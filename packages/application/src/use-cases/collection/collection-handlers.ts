import { createHash, randomBytes } from "node:crypto";
import {
  DomainError, PlaceRegistry, placeIdsWithAncestors, Permissions, formFromIndicator, effectiveIndicatorSemantics, resolvePlace, aggregateRecords, collectFileIds, formTakesFiles, conditionHolds, parseRecordSheet, recordSheetErrorFile, recordSheetTemplate, recordMappingProblems, addDays, toPlainDate, prefillFromLast, validateFormDefinition, validateSubmission, visibleFields, listFieldsToCarry, parameterAnswers, dropUneditable, fillGatedDefaults, fieldGate, type FieldGate,
  type FormDefinition, type FormField, type RecordAggregation, type RecordMapping, type RecordMethod, type Result, type Role, type TenantId,
} from "@donordesk/domain";
import type { ApplyRecordsInput, CreateCollectionLinkInput, PublicSubmitInput, ReviewRecordInput, SaveCollectionFormInput, SubmitRecordInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock, IIdGenerator } from "../../ports/core.js";
import type { IIndicatorRepository, IIndicatorUpdateRepository } from "../../ports/logframe.js";
import type { IReportingPeriodRepository } from "../../ports/reporting.js";
import type { IStorage } from "../../ports/infrastructure.js";
import type { IPlaceRepository } from "../../ports/places.js";
import type { IMyWeekReader } from "../../ports/workplan.js";
import type {
  CollectionFormStatus, ICollectionAssignmentRepository, ICollectionFileRepository, StoredCollectionFile, ICollectionFormRepository, ICollectionLinkRepository, ICollectionRecordRepository, StoredCollectionForm, StoredCollectionLink, StoredCollectionRecord,
} from "../../ports/collection.js";
import type { BulkUpsertIndicatorUpdatesHandler } from "../logframe/bulk-upsert-indicator-updates.js";
import type { AssessmentRecorder } from "./assessment-recorder.js";
import type { LookupActor, LookupResolver } from "./lookup-resolver.js";
import { recordsSeenBy, fieldGateOf, formActorOf } from "./form-record-gate.js";
import { parametersOf } from "./member-parameters.js";
import type { IMemberParameters } from "../../ports/member-parameters.js";
import { entryNamesFor } from "./lookup-resolver.js";
import type { IEntryReader, IListReader } from "../../ports/records.js";
import type { IAccessRuleStore } from "../../ports/records-extras.js";

/**
 * Collection forms that feed indicators (Phase 33.5). A form is designed as a draft (`project.edit`), published (its fields are then
 * frozen), filled by members (`indicator.update`) or by anyone holding a collection link, and every submission waits for a person
 * with `indicator.verify` to accept or reject it. Only accepted records are counted into indicator values, and they arrive as
 * drafts through the same bulk save as typed values, so every window, lock and review rule still applies.
 */

const sha256 = (value: string): string => createHash("sha256").update(value).digest("hex");
const can = (ctx: AuthenticatedContext, permission: Parameters<typeof Permissions.can>[1]) => Permissions.can(ctx.tenant.role as Role, permission);
const fail = <T>(error: DomainError): Result<T, DomainError> => ({ ok: false, error });
const ok = <T>(value: T): Result<T, DomainError> => ({ ok: true, value });

export interface CollectionFormDto {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  status: CollectionFormStatus;
  fields: FormField[];
  mappings: RecordMapping[];
  /** Phase 62: rules across answers, what a record is about, how it scores, and the languages the wording exists in. */
  constraints?: FormDefinition["constraints"];
  subject?: FormDefinition["subject"];
  score?: FormDefinition["score"];
  languages?: FormDefinition["languages"];
  noRepeats?: FormDefinition["noRepeats"];
  access?: FormDefinition["access"];
  /** Phase 74: which questions a role sees or changes, closed periods, and "when … tell someone" rules. */
  fieldAccess?: FormDefinition["fieldAccess"];
  /** Questions this person may see but not change (Phase 74.1): the filler leaves them out of what it asks. */
  readOnlyFields?: string[];
  locks?: FormDefinition["locks"];
  automations?: FormDefinition["automations"];
  counts: { PENDING: number; ACCEPTED: number; REJECTED: number };
  updatedAt: string;
}

export interface CollectionRecordDto {
  id: string;
  formId: string;
  answers: Record<string, unknown>;
  submittedOn: string;
  source: "USER" | "LINK" | "CONNECTOR";
  submitter: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  reviewNote?: string;
  /** Phase 62: the facility, the visit, the score, the quality flags and how answers were established. */
  placeId?: string;
  /** The facility's name and where it sits, for a record that is about one. */
  placeName?: string;
  placePath?: string;
  visitNo?: number;
  score?: StoredCollectionRecord["score"];
  flags?: StoredCollectionRecord["flags"];
  how?: Record<string, string>;
  /** What each place answer means in the organisation's list of places: a path, or why it does not resolve. */
  places?: Record<string, { status: "RESOLVED" | "AMBIGUOUS" | "UNRESOLVED"; label: string }>;
  /** Attached photos and documents by question: the id to download and the name it was sent with. */
  files?: Record<string, { id: string; name: string }>;
  /** The names of the list entries chosen in this record's answers, by entry id. */
  entryLabels?: Record<string, string>;
}

/**
 * The form as this person is shown it (Phase 74.1). Someone who designs forms sees all of it. Everyone else sees the questions their role may
 * view, and is told which of those they may not change; the rules themselves (who is kept from what) are not sent to them.
 */
function viewFor(ctx: AuthenticatedContext, form: StoredCollectionForm, counts: CollectionFormDto["counts"]): [StoredCollectionForm, CollectionFormDto["counts"], string[] | undefined] {
  if (can(ctx, "project.edit")) return [form, counts, undefined];
  const gate = fieldGateOf(ctx, form.definition);
  if (gate.hidden.size === 0 && gate.readOnly.size === 0) return [{ ...form, definition: withoutRules(form.definition) }, counts, undefined];
  const fields = form.definition.fields.filter((f) => gate.visible(f.key));
  return [{ ...form, definition: withoutRules({ ...form.definition, fields }) }, counts, [...gate.readOnly]];
}
const withoutRules = (def: FormDefinition): FormDefinition => { const { fieldAccess: _f, access: _a, ...rest } = def; return rest; };

function toDto(form: StoredCollectionForm, counts: CollectionFormDto["counts"], readOnly?: string[]): CollectionFormDto {
  return {
    id: form.id, projectId: form.projectId, name: form.name, ...(form.description ? { description: form.description } : {}), status: form.status,
    fields: [...form.definition.fields], mappings: form.mappings, counts, updatedAt: form.updatedAt.toISOString(),
    ...(form.definition.constraints ? { constraints: form.definition.constraints } : {}), ...(form.definition.subject ? { subject: form.definition.subject } : {}),
    ...(form.definition.score ? { score: form.definition.score } : {}), ...(form.definition.languages ? { languages: form.definition.languages } : {}),
    ...(form.definition.noRepeats?.length ? { noRepeats: form.definition.noRepeats } : {}), ...(form.definition.access?.length ? { access: form.definition.access } : {}),
    ...(form.definition.fieldAccess?.length ? { fieldAccess: form.definition.fieldAccess } : {}), ...(readOnly && readOnly.length ? { readOnlyFields: readOnly } : {}), ...(form.definition.locks?.length ? { locks: form.definition.locks } : {}), ...(form.definition.automations?.length ? { automations: form.definition.automations } : {}),
  };
}

function toRecordDto(r: StoredCollectionRecord, names: Map<string, string>): CollectionRecordDto {
  return {
    id: r.id, formId: r.formId, answers: r.answers, submittedOn: r.submittedOn, source: r.source,
    submitter: r.submitterName ?? (r.submittedById ? names.get(r.submittedById) ?? "A team member" : "Someone with the link"),
    status: r.status, ...(r.reviewNote ? { reviewNote: r.reviewNote } : {}),
    ...(r.placeId ? { placeId: r.placeId } : {}), ...(r.visitNo ? { visitNo: r.visitNo } : {}), ...(r.score ? { score: r.score } : {}), ...(r.flags ? { flags: r.flags } : {}), ...(r.how ? { how: r.how } : {}),
  };
}

function definitionFrom(input: SaveCollectionFormInput): FormDefinition {
  return {
    fields: input.fields as unknown as FormField[],
    ...(input.constraints?.length ? { constraints: input.constraints as FormDefinition["constraints"] } : {}),
    ...(input.subject && input.subject !== "NONE" ? { subject: input.subject } : {}),
    ...(input.score ? { score: input.score as FormDefinition["score"] } : {}),
    ...(input.languages?.length ? { languages: input.languages } : {}),
    ...(input.noRepeats?.length ? { noRepeats: input.noRepeats as FormDefinition["noRepeats"] } : {}),
  };
}

/** Everything wrong with a form being saved, in one list of sentences. */
function formProblems(input: SaveCollectionFormInput): string[] {
  const definition = definitionFrom(input);
  const problems = validateFormDefinition(definition).map((p) => (p.field ? `${p.field}: ${p.message}` : p.message));
  for (const m of input.mappings) problems.push(...recordMappingProblems(m as RecordMapping, definition.fields));
  return problems;
}

async function loadForm(repo: ICollectionFormRepository, id: string, tenantId: TenantId): Promise<Result<StoredCollectionForm, DomainError>> {
  const found = await repo.findById(id, tenantId);
  if (!found.ok) return found;
  if (!found.value) return fail(DomainError.notFound("Form", id));
  return ok(found.value);
}

export class ListCollectionFormsHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly records: ICollectionRecordRepository) {}

  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<CollectionFormDto[], DomainError>> {
    if (!can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot see forms"));
    const listed = await this.forms.listByProject(projectId, ctx.tenant.tenantId);
    if (!listed.ok) return listed;
    const out: CollectionFormDto[] = [];
    for (const f of listed.value) {
      const counts = await this.records.countByStatus(f.id, ctx.tenant.tenantId);
      if (!counts.ok) return counts;
      out.push(toDto(...viewFor(ctx, f, counts.value)));
    }
    return ok(out);
  }
}

export class GetCollectionFormHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly records: ICollectionRecordRepository) {}

  async handle(ctx: AuthenticatedContext, formId: string): Promise<Result<CollectionFormDto, DomainError>> {
    if (!can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot see forms"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const counts = await this.records.countByStatus(formId, ctx.tenant.tenantId);
    if (!counts.ok) return counts;
    return ok(toDto(...viewFor(ctx, form.value, counts.value)));
  }
}

export class SaveCollectionFormHandler {
  constructor(private readonly ids: IIdGenerator, private readonly forms: ICollectionFormRepository, private readonly indicators: IIndicatorRepository, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  /** Creates a draft (no `formId`) or replaces a draft's design. A published form is not edited: close it and make a new one. */
  async handle(ctx: AuthenticatedContext, input: SaveCollectionFormInput, formId?: string): Promise<Result<{ id: string }, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot design forms"));
    const problems = formProblems(input);
    if (problems.length > 0) return fail(DomainError.validation(problems[0]!, { problems }));
    const indicators = await this.indicators.findByProject(input.projectId, ctx.tenant.tenantId);
    if (!indicators.ok) return indicators;
    const known = new Set(indicators.value.map((i) => i.id));
    for (const m of input.mappings) if (!known.has(m.indicatorId)) return fail(DomainError.validation("A mapping names an indicator that is not in this project."));

    const now = this.clock.now();
    const base = { name: input.name.trim(), ...(input.description?.trim() ? { description: input.description.trim() } : {}), definition: definitionFrom(input), mappings: input.mappings as RecordMapping[] };
    if (!formId) {
      const id = this.ids.generate();
      const created = await this.forms.create({ id, tenantId: ctx.tenant.tenantId, projectId: input.projectId, ...base, status: "DRAFT", createdById: ctx.tenant.userId, createdAt: now, updatedAt: now });
      if (!created.ok) return created;
      await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.form.created", entityType: "collection_form", entityId: id, projectId: input.projectId });
      return ok({ id });
    }
    const existing = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!existing.ok) return existing;
    if (existing.value.projectId !== input.projectId) return fail(DomainError.validation("A form cannot move to another project."));
    if (existing.value.status !== "DRAFT") return fail(DomainError.conflict("A published form cannot be edited. Close it and make a new one so earlier records keep the questions they were answered with."));
    const { description: _drop, ...without } = existing.value;
    // Who sees which records or questions, closed periods and rules are set by their own handlers and survive a redesign.
    const { access, fieldAccess, locks, automations } = existing.value.definition;
    const kept = { ...(access?.length ? { access } : {}), ...(fieldAccess?.length ? { fieldAccess } : {}), ...(locks?.length ? { locks } : {}), ...(automations?.length ? { automations } : {}) };
    const saved = await this.forms.update({ ...without, ...base, definition: { ...base.definition, ...kept }, updatedAt: now });
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.form.updated", entityType: "collection_form", entityId: formId, projectId: input.projectId });
    return ok({ id: formId });
  }
}

export class SetCollectionFormStatusHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, formId: string, to: "PUBLISHED" | "CLOSED" | "REOPENED"): Promise<Result<void, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot publish, close or reopen forms"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    if (to === "PUBLISHED") {
      if (form.value.status !== "DRAFT") return fail(DomainError.conflict("Only a draft can be published."));
      const problems = validateFormDefinition(form.value.definition);
      if (problems.length > 0) return fail(DomainError.validation(problems[0]!.message));
      // An assessment (a form about a facility or one that scores) is read on its own and may feed no indicator; any other form must say what it feeds.
      const standsAlone = (form.value.definition.subject ?? "NONE") !== "NONE" || form.value.definition.score !== undefined;
      if (form.value.mappings.length === 0 && !standsAlone) return fail(DomainError.validation("Say which indicator this form feeds before publishing it."));
    } else if (to === "REOPENED") {
      // A closed form is frozen, so reopening gives back exactly the questions the records were answered with.
      if (form.value.status !== "CLOSED") return fail(DomainError.conflict("Only a closed form can be reopened."));
    } else if (form.value.status !== "PUBLISHED") return fail(DomainError.conflict("Only a published form can be closed."));
    const next = to === "REOPENED" ? "PUBLISHED" : to;
    const saved = await this.forms.update({ ...form.value, status: next, updatedAt: this.clock.now() });
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: `collection.form.${to === "PUBLISHED" ? "published" : to === "REOPENED" ? "reopened" : "closed"}`, entityType: "collection_form", entityId: formId, projectId: form.value.projectId });
    return ok(undefined);
  }
}

/** Removes a draft form that was never published (Phase 58.3). A published or closed form keeps its records, so it can only be closed. */
export class DeleteDraftCollectionFormHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly audit: IAuditLogger) {}

  async handle(ctx: AuthenticatedContext, formId: string): Promise<Result<void, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot delete forms"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    if (form.value.status !== "DRAFT") return fail(DomainError.conflict("Only a draft that was never published can be deleted. Close a published form instead."));
    const removed = await this.forms.deleteDraft(formId, ctx.tenant.tenantId);
    if (!removed.ok) return removed;
    if (!removed.value) return fail(DomainError.conflict("This form was published meanwhile, so it was not deleted."));
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.form.deleted", entityType: "collection_form", entityId: formId, projectId: form.value.projectId });
    return ok(undefined);
  }
}

/** Who is submitting, and what the record may be about. A link has no user and no facility. */
interface Submitter { source: "USER" | "LINK"; userId?: string; name?: string }

/** Shared by the member and public paths: validate against the form, then store once under the client's own id. */
async function storeSubmission(
  repo: ICollectionRecordRepository, ids: IIdGenerator, clock: IClock, form: StoredCollectionForm,
  who: Submitter,
  input: SubmitRecordInput,
  files?: ICollectionFileRepository,
  recorder?: AssessmentRecorder,
  lookup?: { resolver: LookupResolver; actor: LookupActor },
  gate?: FieldGate,
  fixed?: Readonly<Record<string, string>>,
): Promise<Result<{ id: string; duplicate: boolean; ignored: string[] }, DomainError>> {
  if (form.status !== "PUBLISHED") return fail(DomainError.conflict("This form is not open for answers."));
  // Questions this person may not change are ignored and named; ones with a starting answer start there (Phase 74.1).
  const gated = gate ? dropUneditable(input.answers, gate) : undefined;
  const gatedAnswers = gate && gated ? fillGatedDefaults(gated.answers, form.definition.fields, gate) : input.answers;
  // A rule that ties a question to the person's own value fixes that answer on every record they add (Phase 74.2).
  const sent = fixed && Object.keys(fixed).length > 0 ? { ...gatedAnswers, ...fixed } : gatedAnswers;
  const checked = validateSubmission(form.definition, sent, { how: input.how ?? {} });
  if (gated) checked.ignored = [...new Set([...checked.ignored, ...gated.ignored])];
  if (checked.problems.length > 0) return fail(DomainError.validation(checked.problems[0]!.message, { problems: checked.problems }));
  // A looked-up answer is copied from the entry the person picked, as that person may see it (Phase 73.2).
  if (lookup) {
    const resolved = await lookup.resolver.apply(lookup.actor, form.definition, checked.values);
    if (!resolved.ok) return resolved;
    checked.values = resolved.value;
  }
  // An attached file must be one that was uploaded to this very form: an id from anywhere else is refused.
  for (const f of collectFileIds(form.definition, checked.values)) {
    const stored = files ? await files.findById(f.id, form.tenantId) : null;
    if (stored && !stored.ok) return stored;
    if (!files || !stored?.value || stored.value.formId !== form.id) return fail(DomainError.validation(`${f.label}: that file was not found. Attach it again.`));
  }
  const now = clock.now();
  let extras: Awaited<ReturnType<AssessmentRecorder["prepare"]>> | undefined;
  if (recorder) {
    extras = await recorder.prepare(form, checked, { placeId: input.placeId, startedAt: input.startedAt ? new Date(input.startedAt) : undefined, now });
    if (!extras.ok) return extras;
  }
  const stored = await repo.createOnce({
    id: input.id ?? ids.generate(), tenantId: form.tenantId, formId: form.id, projectId: form.projectId, answers: checked.values,
    submittedOn: toPlainDate(now)!, source: who.source, ...(who.userId ? { submittedById: who.userId } : {}), ...(who.name ? { submitterName: who.name } : {}),
    status: "PENDING", createdAt: now, ...(extras?.ok ? extras.value : {}),
  });
  if (!stored.ok) return stored;
  if (stored.value.created && recorder) await recorder.after(form, { id: stored.value.record.id, placeId: stored.value.record.placeId }, who.userId, form.tenantId);
  return ok({ id: stored.value.record.id, duplicate: !stored.value.created, ignored: checked.ignored });
}

export class SubmitCollectionRecordHandler {
  constructor(private readonly ids: IIdGenerator, private readonly forms: ICollectionFormRepository, private readonly records: ICollectionRecordRepository, private readonly audit: IAuditLogger, private readonly clock: IClock, private readonly files?: ICollectionFileRepository, private readonly recorder?: AssessmentRecorder, private readonly resolver?: LookupResolver, private readonly memberParameters?: IMemberParameters) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: SubmitRecordInput): Promise<Result<{ id: string; duplicate: boolean; ignored: string[] }, DomainError>> {
    if (!can(ctx, "collection.submit")) return fail(DomainError.forbidden("You cannot submit records"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const stored = await storeSubmission(this.records, this.ids, this.clock, form.value, { source: "USER", userId: ctx.tenant.userId }, input, this.files, this.recorder, this.resolver ? { resolver: this.resolver, actor: { tenantId: ctx.tenant.tenantId, userId: ctx.tenant.userId, role: ctx.tenant.role, external: ctx.tenant.external === true } } : undefined, fieldGateOf(ctx, form.value.definition), parameterAnswers(form.value.definition.access ?? [], formActorOf(ctx, await parametersOf(this.memberParameters, ctx, form.value.projectId))));
    if (stored.ok && !stored.value.duplicate) {
      await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.record.submitted", entityType: "collection_record", entityId: stored.value.id, projectId: form.value.projectId });
    }
    return stored;
  }
}

export class ListCollectionRecordsHandler {
  constructor(
    private readonly forms: ICollectionFormRepository,
    private readonly records: ICollectionRecordRepository,
    private readonly names: (tenantId: TenantId) => Promise<Map<string, string>>,
    private readonly places?: IPlaceRepository,
    private readonly files?: ICollectionFileRepository,
    private readonly lists?: { entries: IEntryReader; rules: IAccessRuleStore; lists: Pick<IListReader, "findById"> },
    private readonly memberParameters?: IMemberParameters,
  ) {}

  async handle(ctx: AuthenticatedContext, formId: string, status?: "PENDING" | "ACCEPTED" | "REJECTED"): Promise<Result<CollectionRecordDto[], DomainError>> {
    if (!can(ctx, "indicator.update") && !can(ctx, "indicator.verify")) return fail(DomainError.forbidden("You cannot see collected records"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const listed = await this.records.listByForm(formId, ctx.tenant.tenantId, status);
    if (!listed.ok) return listed;
    const names = await this.names(ctx.tenant.tenantId);
    // Who sees which records (Phase 73.5): limits viewing only, never what totals count.
    const dtos = recordsSeenBy(ctx, form.value.definition, listed.value, "SEE", await parametersOf(this.memberParameters, ctx, form.value.projectId)).map((r) => toRecordDto(r, names));

    // A place answer is read against the organisation's list of places, never guessed: a word it cannot tell apart stays "to confirm".
    const placeFields = form.value.definition.fields.filter((f) => f.type === "PLACE");
    if ((placeFields.length > 0 || dtos.some((d) => d.placeId)) && this.places) {
      const all = await this.places.list(ctx.tenant.tenantId, { includeArchived: true });
      if (all.ok) {
        const registry = new PlaceRegistry(all.value.map(({ tenantId: _t, createdById: _c, archivedAt: _a, ...record }) => record));
        for (const dto of dtos) {
          const named = dto.placeId ? all.value.find((p) => p.id === dto.placeId) : undefined;
          if (named) { dto.placeName = named.name; dto.placePath = registry.pathLabel(named.id); }
        }
        for (const dto of dtos) {
          for (const f of placeFields) {
            const text = dto.answers[f.key];
            if (typeof text !== "string" || !text.trim()) continue;
            const hit = resolvePlace(text, registry);
            (dto.places ??= {})[f.key] = hit.status === "RESOLVED"
              ? { status: "RESOLVED", label: registry.pathLabel(hit.place.id) }
              : { status: hit.status, label: hit.status === "AMBIGUOUS" ? "More than one place has this name" : "Not in the list of places" };
          }
        }
      }
    }
    // A chosen list entry reads as its name, as this viewer may see it (never the bare id).
    const refs = form.value.definition.fields.filter((f) => f.type === "REFERENCE" || f.type === "MULTI_REFERENCE");
    if (this.lists && refs.length > 0) {
      const pairs = dtos.flatMap((d) => refs.flatMap((f) => (Array.isArray(d.answers[f.key]) ? (d.answers[f.key] as unknown[]) : [d.answers[f.key]]).filter((x): x is string => typeof x === "string").map((entryId) => ({ listId: f.list ?? "", entryId }))));
      const names = await entryNamesFor(this.lists, { tenantId: ctx.tenant.tenantId, userId: ctx.tenant.userId, role: ctx.tenant.role, external: ctx.tenant.external === true }, pairs);
      for (const d of dtos) d.entryLabels = names;
    }
    if (this.files) {
      for (const dto of dtos) {
        // Photos, signatures and files inside tables or repeats: the question's key (a path inside a table or repeat) points to the file to open.
        for (const f of collectFileIds(form.value.definition, dto.answers)) {
          const stored = await this.files.findById(f.id, ctx.tenant.tenantId);
          if (stored.ok && stored.value) (dto.files ??= {})[f.key] = { id: f.id, name: stored.value.fileName };
        }
      }
    }
    return ok(dtos);
  }
}

export class ReviewCollectionRecordHandler {
  constructor(private readonly records: ICollectionRecordRepository, private readonly audit: IAuditLogger, private readonly clock: IClock, private readonly forms?: ICollectionFormRepository, private readonly memberParameters?: IMemberParameters) {}

  async handle(ctx: AuthenticatedContext, recordId: string, input: ReviewRecordInput): Promise<Result<void, DomainError>> {
    if (!can(ctx, "indicator.verify")) return fail(DomainError.forbidden("You cannot review collected records"));
    const found = await this.records.findById(recordId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Record", recordId));
    if (this.forms) {
      const form = await this.forms.findById(found.value.formId, ctx.tenant.tenantId);
      if (form.ok && form.value && recordsSeenBy(ctx, form.value.definition, [found.value], "SEE", await parametersOf(this.memberParameters, ctx, form.value.projectId)).length === 0) return fail(DomainError.notFound("Record", recordId));
    }
    if (input.decision === "REJECT" && !input.note?.trim()) return fail(DomainError.validation("Say why this record is rejected."));
    const record = found.value;
    if (input.decision === "REOPEN") {
      // A reviewed record goes back to waiting; totals read only accepted records, so they follow at once.
      if (record.status === "PENDING") return fail(DomainError.conflict("This record is already waiting for review."));
      const { reviewNote: _n, reviewedById: _r, reviewedAt: _a, ...rest } = record;
      const reopened = await this.records.update({ ...rest, status: "PENDING" });
      if (!reopened.ok) return reopened;
      await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.record.reopened", entityType: "collection_record", entityId: recordId, projectId: record.projectId });
      return ok(undefined);
    }
    const next = input.decision === "ACCEPT" ? "ACCEPTED" : "REJECTED";
    const saved = await this.records.update({ ...record, status: next, reviewedById: ctx.tenant.userId, reviewedAt: this.clock.now(), ...(input.note?.trim() ? { reviewNote: input.note.trim() } : {}) });
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: `collection.record.${next.toLowerCase()}`, entityType: "collection_record", entityId: recordId, projectId: record.projectId });
    return ok(undefined);
  }
}

export interface CollectionLinkDto { id: string; label: string; expiresAt: string; live: boolean; revoked: boolean }

export class CreateCollectionLinkHandler {
  constructor(private readonly ids: IIdGenerator, private readonly forms: ICollectionFormRepository, private readonly links: ICollectionLinkRepository, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  /** The token is shown once; only its hash is stored. */
  async handle(ctx: AuthenticatedContext, formId: string, input: CreateCollectionLinkInput): Promise<Result<{ id: string; token: string; expiresAt: string }, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot create collection links"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    if (form.value.status !== "PUBLISHED") return fail(DomainError.conflict("Publish the form before sharing it."));
    if (form.value.definition.subject === "FACILITY" || form.value.definition.subject === "PLACE") return fail(DomainError.conflict("A form about a facility is filled in by your team, not through a public link: a visitor cannot be trusted to choose the facility."));
    const now = this.clock.now();
    const token = randomBytes(24).toString("base64url");
    const link: StoredCollectionLink = {
      id: this.ids.generate(), tenantId: ctx.tenant.tenantId, formId, label: input.label, tokenHash: sha256(token),
      expiresAt: new Date(now.getTime() + input.expiresInDays * 86_400_000), createdById: ctx.tenant.userId, createdAt: now,
    };
    const saved = await this.links.create(link);
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.link.created", entityType: "collection_link", entityId: link.id, projectId: form.value.projectId });
    return ok({ id: link.id, token, expiresAt: link.expiresAt.toISOString() });
  }
}

export class ListCollectionLinksHandler {
  constructor(private readonly links: ICollectionLinkRepository, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, formId: string): Promise<Result<CollectionLinkDto[], DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot see collection links"));
    const listed = await this.links.listByForm(formId, ctx.tenant.tenantId);
    if (!listed.ok) return listed;
    const now = this.clock.now();
    return ok(listed.value.map((l) => ({ id: l.id, label: l.label, expiresAt: l.expiresAt.toISOString(), revoked: l.revokedAt !== undefined, live: l.revokedAt === undefined && l.expiresAt > now })));
  }
}

export class RevokeCollectionLinkHandler {
  constructor(private readonly links: ICollectionLinkRepository, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, linkId: string): Promise<Result<void, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot revoke collection links"));
    const found = await this.links.findById(linkId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Link", linkId));
    const saved = await this.links.revoke(linkId, ctx.tenant.tenantId, this.clock.now());
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.link.revoked", entityType: "collection_link", entityId: linkId });
    return ok(undefined);
  }
}

/**
 * The public side of a collection link. The visitor has no session: the token names the form. Unknown, expired, revoked and
 * closed-form tokens are all "not available", so a link cannot be probed. Runs on the organisation's own container once the
 * admin one has found which organisation the token belongs to.
 */
export class ResolveCollectionLinkHandler {
  constructor(private readonly links: ICollectionLinkRepository, private readonly clock: IClock) {}

  async handle(token: string): Promise<Result<{ tenantId: TenantId; formId: string; linkId: string }, DomainError>> {
    const found = await this.links.findByTokenHash(sha256(token));
    if (!found.ok) return found;
    const link = found.value;
    if (!link || link.revokedAt || link.expiresAt <= this.clock.now()) return fail(DomainError.notFound("Link", "unavailable"));
    return ok({ tenantId: link.tenantId, formId: link.formId, linkId: link.id });
  }
}

export class PublicCollectionFormHandler {
  constructor(private readonly forms: ICollectionFormRepository) {}

  /** The questions only: no mappings, no project, no counts. */
  async handle(tenantId: TenantId, formId: string): Promise<Result<{ name: string; description?: string; fields: FormField[]; constraints?: FormDefinition["constraints"]; languages?: FormDefinition["languages"] }, DomainError>> {
    const form = await loadForm(this.forms, formId, tenantId);
    if (!form.ok || form.value.status !== "PUBLISHED" || (form.value.definition.subject ?? "NONE") !== "NONE") return fail(DomainError.notFound("Form", "unavailable"));
    // A person on a link is asked only the questions a rule lets "a person using a link" change (Phase 74.1).
    const gate = fieldGate(form.value.definition.fieldAccess, { role: "LINK", unrestricted: false }, form.value.definition.fields);
    return ok({
      name: form.value.name, ...(form.value.description ? { description: form.value.description } : {}), fields: form.value.definition.fields.filter((f) => gate.editable(f.key)),
      ...(form.value.definition.constraints ? { constraints: form.value.definition.constraints } : {}), ...(form.value.definition.languages ? { languages: form.value.definition.languages } : {}),
    });
  }
}

export class PublicSubmitCollectionRecordHandler {
  constructor(private readonly ids: IIdGenerator, private readonly forms: ICollectionFormRepository, private readonly records: ICollectionRecordRepository, private readonly audit: IAuditLogger, private readonly clock: IClock, private readonly files?: ICollectionFileRepository, private readonly resolver?: LookupResolver) {}

  async handle(tenantId: TenantId, formId: string, linkId: string, input: PublicSubmitInput): Promise<Result<{ id: string; duplicate: boolean }, DomainError>> {
    const form = await loadForm(this.forms, formId, tenantId);
    if (!form.ok || (form.value.definition.subject ?? "NONE") !== "NONE") return fail(DomainError.notFound("Form", "unavailable"));
    const stored = await storeSubmission(this.records, this.ids, this.clock, form.value, { source: "LINK", ...(input.submitterName ? { name: input.submitterName } : {}) }, input, this.files, undefined, this.resolver ? { resolver: this.resolver, actor: { tenantId, userId: `link:${linkId}`, role: "LINK" } } : undefined, fieldGate(form.value.definition.fieldAccess, { role: "LINK", unrestricted: false }, form.value.definition.fields));
    if (!stored.ok) return stored;
    if (!stored.value.duplicate) {
      await this.audit.record({ tenantId, actorId: `link:${linkId}`, eventType: "collection.record.submitted", entityType: "collection_record", entityId: stored.value.id, projectId: form.value.projectId });
    }
    return ok({ id: stored.value.id, duplicate: stored.value.duplicate });
  }
}

export interface RecordTotalsDto {
  indicatorId: string;
  indicatorCode: string;
  method: RecordMethod;
  periods: Array<{ periodId: string; label: string; value: string; recordCount: number }>;
  outsidePeriods: number;
  missingFigure: number;
  duplicates: number;
}

/** What the accepted records add up to, per mapped indicator and period (read-only; nothing is written). */
export class PreviewCollectionTotalsHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly records: ICollectionRecordRepository, private readonly indicators: IIndicatorRepository, private readonly periods: IReportingPeriodRepository) {}

  async compute(ctx: AuthenticatedContext, formId: string): Promise<Result<{ form: StoredCollectionForm; totals: Array<{ mapping: RecordMapping; code: string; aggregation: RecordAggregation; periods: Array<{ id: string; label: string }> }> }, DomainError>> {
    if (!can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot see collected totals"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const [accepted, indicators, periods] = await Promise.all([
      this.records.listByForm(formId, ctx.tenant.tenantId, "ACCEPTED"),
      this.indicators.findByProject(form.value.projectId, ctx.tenant.tenantId),
      this.periods.findByProject(form.value.projectId, ctx.tenant.tenantId),
    ]);
    if (!accepted.ok) return accepted;
    if (!indicators.ok) return indicators;
    if (!periods.ok) return periods;
    const codes = new Map(indicators.value.map((i) => [i.id, i.code]));
    const spans = periods.value.map((p) => ({ id: p.id, start: toPlainDate(p.duration.start)!, end: toPlainDate(p.duration.end)!, label: p.duration.start.toISOString().slice(0, 10) + " – " + p.duration.end.toISOString().slice(0, 10) }));
    const collected = accepted.value.map((r) => ({ id: r.id, submittedOn: r.submittedOn, answers: r.answers }));
    return ok({
      form: form.value,
      periods: spans,
      totals: form.value.mappings.map((mapping) => ({ mapping, code: codes.get(mapping.indicatorId) ?? mapping.indicatorId, aggregation: aggregateRecords(collected, mapping, spans), periods: spans })),
    } as never);
  }

  async handle(ctx: AuthenticatedContext, formId: string): Promise<Result<RecordTotalsDto[], DomainError>> {
    const computed = await this.compute(ctx, formId);
    if (!computed.ok) return computed;
    return ok(computed.value.totals.map((t) => ({
      indicatorId: t.mapping.indicatorId, indicatorCode: t.code, method: t.mapping.method,
      periods: t.aggregation.periods.map((p) => ({ periodId: p.periodId, label: t.periods.find((x) => x.id === p.periodId)?.label ?? p.periodId, value: p.value, recordCount: p.recordCount })),
      outsidePeriods: t.aggregation.outsidePeriods.length, missingFigure: t.aggregation.missingFigure.length, duplicates: t.aggregation.duplicates.length,
    })));
  }
}

/** Writes the accepted records' totals for one period into the indicator grid as drafts (verified values are left as they are). */
export class ApplyCollectionTotalsHandler {
  constructor(
    private readonly totals: PreviewCollectionTotalsHandler,
    private readonly updates: IIndicatorUpdateRepository,
    private readonly bulk: BulkUpsertIndicatorUpdatesHandler,
  ) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: ApplyRecordsInput): Promise<Result<{ saved: number; skipped: number; indicators: string[] }, DomainError>> {
    if (!can(ctx, "indicator.update")) return fail(DomainError.forbidden("You cannot enter indicator values"));
    const computed = await this.totals.compute(ctx, formId);
    if (!computed.ok) return computed;
    const rows = [];
    const codes: string[] = [];
    for (const t of computed.value.totals) {
      const forPeriod = t.aggregation.periods.find((p) => p.periodId === input.reportingPeriodId);
      if (!forPeriod || forPeriod.value === "") continue;
      const existing = await this.updates.findByIndicatorAndPeriod(t.mapping.indicatorId, input.reportingPeriodId, ctx.tenant.tenantId);
      if (!existing.ok) return existing;
      rows.push({
        indicatorId: t.mapping.indicatorId, periodAchievement: forPeriod.value, cumulativeAchievement: existing.value?.cumulativeAchievement ?? "",
        dataSource: `Collected through "${computed.value.form.name}" (${forPeriod.recordCount} record${forPeriod.recordCount === 1 ? "" : "s"})`,
      });
      codes.push(t.code);
    }
    if (rows.length === 0) return fail(DomainError.validation("No accepted records fall in this period, so there is nothing to enter."));
    const saved = await this.bulk.handle(ctx, { reportingPeriodId: input.reportingPeriodId, updates: rows });
    if (!saved.ok) return saved;
    return ok({ saved: saved.value.saved, skipped: saved.value.skipped, indicators: codes });
  }
}

// Re-exported so the web form can ask the same rule the server enforces.
export { conditionHolds, visibleFields };

export interface RecordImportPreview {
  total: number;
  valid: number;
  invalid: number;
  unknownColumns: string[];
  missingColumns: string[];
  rows: Array<{ rowNumber: number; problems: string[]; ignored: string[] }>;
  /** The person's own sheet with a Problems column, only the rows to fix; absent when every row is fine. */
  errorFile?: string;
  /** How many records were stored (0 for a preview, or when nothing was imported). */
  saved: number;
}

/** The form's own blank sheet: one column per question, named by its label. */
export class GetCollectionSheetTemplateHandler {
  constructor(private readonly forms: ICollectionFormRepository) {}

  async handle(ctx: AuthenticatedContext, formId: string): Promise<Result<{ fileName: string; text: string }, DomainError>> {
    if (!can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot see forms"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    return ok({ fileName: `${form.value.name.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "form"}-template.csv`, text: recordSheetTemplate(form.value.definition) });
  }
}

/**
 * Records from a spreadsheet. A preview (`apply: false`) saves nothing; applying needs every row to be right, so one bad row
 * blocks the sheet and the error file says which. Each row is stored under an id made from the sheet and its row number, so
 * applying the same sheet twice stores it once.
 */
export class ImportCollectionRecordsHandler {
  constructor(private readonly ids: IIdGenerator, private readonly forms: ICollectionFormRepository, private readonly records: ICollectionRecordRepository, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: { text: string; apply: boolean }): Promise<Result<RecordImportPreview, DomainError>> {
    if (!can(ctx, "indicator.update")) return fail(DomainError.forbidden("You cannot submit records"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const sheet = parseRecordSheet(form.value.definition, input.text);
    const preview: RecordImportPreview = {
      total: sheet.rows.length, valid: sheet.valid, invalid: sheet.invalid, unknownColumns: sheet.unknownColumns, missingColumns: sheet.missingColumns,
      rows: sheet.rows.filter((r) => r.problems.length > 0 || r.ignored.length > 0).map((r) => ({ rowNumber: r.rowNumber, problems: r.problems, ignored: r.ignored })),
      ...(sheet.invalid > 0 ? { errorFile: recordSheetErrorFile(sheet) } : {}), saved: 0,
    };
    if (!input.apply) return ok(preview);
    if (form.value.status !== "PUBLISHED") return fail(DomainError.conflict("This form is not open for answers."));
    if (sheet.invalid > 0) return fail(DomainError.validation(`${sheet.invalid} row${sheet.invalid === 1 ? " has" : "s have"} a problem, so nothing was imported. Fix them in the error file and import again.`, { preview }));
    if (sheet.rows.length === 0) return fail(DomainError.validation("The sheet has no rows."));

    const sheetKey = createHash("sha256").update(formId + "\n" + input.text).digest("hex").slice(0, 24);
    const now = this.clock.now();
    let saved = 0;
    for (const row of sheet.rows) {
      const stored = await this.records.createOnce({
        id: `imp-${sheetKey}-${row.rowNumber}`, tenantId: form.value.tenantId, formId, projectId: form.value.projectId, answers: row.answers,
        submittedOn: toPlainDate(now)!, source: "USER", submittedById: ctx.tenant.userId, status: "PENDING", createdAt: now,
      });
      if (!stored.ok) return stored;
      if (stored.value.created) saved += 1;
    }
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.records.imported", entityType: "collection_form", entityId: formId, projectId: form.value.projectId, newValue: String(saved) });
    return ok({ ...preview, saved });
  }
}

/** What may be attached: photos and documents, small. The type is checked by what it says it is and by its first bytes. */
export const COLLECTION_FILE_LIMIT_BYTES = 5 * 1024 * 1024;
/** A recorded clip may be longer than a photo is large (Phase 74.5). */
export const COLLECTION_AUDIO_LIMIT_BYTES = 10 * 1024 * 1024;
const FILE_SIGNATURES: Array<{ type: string; starts: number[] }> = [
  { type: "audio/ogg", starts: [0x4f, 0x67, 0x67, 0x53] },
  { type: "audio/webm", starts: [0x1a, 0x45, 0xdf, 0xa3] },
  { type: "audio/mpeg", starts: [0x49, 0x44, 0x33] },
  { type: "image/jpeg", starts: [0xff, 0xd8, 0xff] },
  { type: "image/png", starts: [0x89, 0x50, 0x4e, 0x47] },
  { type: "application/pdf", starts: [0x25, 0x50, 0x44, 0x46] },
];

/** The type of an upload, from its bytes (never from what the sender claimed), or null when it is not an allowed kind. */
export function collectionFileType(bytes: Buffer): string | null {
  if (bytes.length > 12 && bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (bytes.length > 12 && bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WAVE") return "audio/wav";
  if (bytes.length > 12 && bytes.subarray(4, 8).toString() === "ftyp") return "audio/mp4";
  return FILE_SIGNATURES.find((s) => s.starts.every((b, i) => bytes[i] === b))?.type ?? null;
}

async function storeCollectionFile(
  files: ICollectionFileRepository, storage: IStorage, ids: IIdGenerator, clock: IClock, form: StoredCollectionForm,
  who: { source: "USER" | "LINK"; userId?: string }, file: { name: string; bytes: Buffer },
): Promise<Result<{ id: string; name: string }, DomainError>> {
  if (form.status !== "PUBLISHED") return fail(DomainError.conflict("This form is not open for answers."));
  if (!formTakesFiles(form.definition)) return fail(DomainError.validation("This form does not ask for a file."));
  if (file.bytes.length === 0) return fail(DomainError.validation("That file is empty."));
  const contentType = collectionFileType(file.bytes);
  if (!contentType) return fail(DomainError.validation("Attach a photo (JPEG, PNG or WebP), a PDF or a recording."));
  const limit = contentType.startsWith("audio/") ? COLLECTION_AUDIO_LIMIT_BYTES : COLLECTION_FILE_LIMIT_BYTES;
  if (file.bytes.length > limit) return fail(DomainError.validation(`That file is larger than ${limit / (1024 * 1024)} MB.`));
  const id = ids.generate().replace(/[^A-Za-z0-9_-]/g, "");
  const storageKey = `collection/${form.tenantId.toString()}/${form.id}/${id}`;
  await storage.put({ key: storageKey, body: file.bytes, contentType });
  const name = (file.name.split(/[\\/]/).pop() ?? "").replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "file";
  const saved = await files.create({ id, tenantId: form.tenantId, formId: form.id, fileName: name, contentType, size: file.bytes.length, storageKey, source: who.source, ...(who.userId ? { uploadedById: who.userId } : {}), createdAt: clock.now() });
  if (!saved.ok) return saved;
  return ok({ id, name });
}

export class UploadCollectionFileHandler {
  constructor(private readonly ids: IIdGenerator, private readonly forms: ICollectionFormRepository, private readonly files: ICollectionFileRepository, private readonly storage: IStorage, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, formId: string, file: { name: string; bytes: Buffer }): Promise<Result<{ id: string; name: string }, DomainError>> {
    if (!can(ctx, "collection.submit")) return fail(DomainError.forbidden("You cannot submit records"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    return storeCollectionFile(this.files, this.storage, this.ids, this.clock, form.value, { source: "USER", userId: ctx.tenant.userId }, file);
  }

  /** From a collection link: the token already named the form. */
  async handlePublic(tenantId: TenantId, formId: string, file: { name: string; bytes: Buffer }): Promise<Result<{ id: string; name: string }, DomainError>> {
    const form = await loadForm(this.forms, formId, tenantId);
    if (!form.ok) return fail(DomainError.notFound("Form", "unavailable"));
    return storeCollectionFile(this.files, this.storage, this.ids, this.clock, form.value, { source: "LINK" }, file);
  }
}

/** The bytes of an attached file, for the people who review records (never for the public). */
export class GetCollectionFileHandler {
  constructor(private readonly files: ICollectionFileRepository, private readonly storage: IStorage) {}

  async handle(ctx: AuthenticatedContext, fileId: string): Promise<Result<{ fileName: string; contentType: string; bytes: Buffer }, DomainError>> {
    if (!can(ctx, "indicator.update") && !can(ctx, "indicator.verify")) return fail(DomainError.forbidden("You cannot see collected files"));
    const found: StoredCollectionFile | null | undefined = await this.files.findById(fileId, ctx.tenant.tenantId).then((r) => (r.ok ? r.value : null));
    if (!found) return fail(DomainError.notFound("File", fileId));
    return ok({ fileName: found.fileName, contentType: found.contentType, bytes: await this.storage.read(found.storageKey) });
  }
}

export interface OfflinePackDto {
  projectId: string;
  generatedAt: string;
  /** The forms that are open for answers, with their questions; nothing else about the project. */
  forms: Array<{ id: string; name: string; description?: string; fields: FormField[]; constraints?: FormDefinition["constraints"]; subject?: FormDefinition["subject"]; score?: FormDefinition["score"]; languages?: FormDefinition["languages"] }>;
  /** The live places, for place questions: an id, a name and the path that tells two of the same name apart. `facility` marks a facility (a facility form offers only those). */
  places: Array<{ id: string; name: string; path: string; adminLevel?: number; facility?: boolean }>;
  /**
   * Pack v4 (Phase 62): the facilities given to this person that are not finished, and what the last accepted visit says about the facts a
   * form carries forward for those facilities only. No scores, no other facilities' answers: a lost phone gives away its own round only.
   */
  assignments?: Array<{ id: string; formId: string; placeId: string; status: string; dueOn?: string }>;
  prefill?: Array<{ formId: string; placeId: string; values: Record<string, unknown> }>;
  /** Phase 73: the entries of the lists the forms choose from, as this person may see them, with only the answers a form copies or narrows by. */
  listEntries?: Array<{ listId: string; entries: Array<{ id: string; label: string; values: Record<string, unknown> }> }>;
  /**
   * Pack v2 (Phase 44), present only when the handler was given the readers. The numbers the person may type (calculated ones left
   * out), the project's reporting periods (so a day can be matched to one with no connection) and the person's OWN open planned
   * items for the next 14 days. Still no recorded values, no people and no files.
   */
  indicators?: Array<{ id: string; code: string; name: string; type: string; disaggregationRequired: boolean; recordByPlace?: boolean; placeLevel?: number; unit?: string; frequency?: string }>;
  periods?: Array<{ id: string; reportType: string; startDate: string; endDate: string; status: string }>;
  plan?: Array<{ id: string; title: string; plannedStart: string; plannedEnd: string; status: string; location?: string; placeIds?: string[] }>;
  /**
   * Pack v3 (Phase 57, place-first entry): the places a person can start from (the project's open areas and the places inside them),
   * where each indicator is measured, and the current by-place figures of the open periods for those places only (no people, no files).
   */
  entryPlaces?: Array<{ placeId: string; name: string; path: string }>;
  indicatorPlaces?: Array<{ indicatorId: string; scope: string; level?: number | null; placeIds?: string[] }>;
  placeCells?: Array<{ periodId: string; indicatorId: string; placeId: string; value: string; locked: boolean; lockReason?: string }>;
}

/** The readers pack v2 needs. All optional: a handler built without them answers exactly as pack v1 did. */
export interface OfflinePackReaders {
  indicators?: Pick<IIndicatorRepository, "findByProject">;
  periods?: Pick<IReportingPeriodRepository, "findByProject">;
  myWeek?: Pick<IMyWeekReader, "openPlannedFor">;
  /** Pack v3 (Phase 57). */
  entryPlaces?: { handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<Array<{ placeId: string; name: string; path: string }>, DomainError>> };
  placeSheet?: { handle(ctx: AuthenticatedContext, input: { projectId: string; periodId?: string }): Promise<Result<{ rows: Array<{ placeId: string }>; columns: Array<{ indicatorId: string; lock: string | null }>; cells: Array<Array<{ value: string } | string>> }, DomainError>> };
  /** Pack v4 (Phase 62). */
  assessments?: { assignments: Pick<ICollectionAssignmentRepository, "listForAssignee">; records: Pick<ICollectionRecordRepository, "listByPlace"> };
  /** Pack v4 (Phase 73): the entries of lists the forms choose from. `fields` are the only answers carried for each list. */
  listEntries?: { read(ctx: AuthenticatedContext, lists: ReadonlyArray<{ listId: string; fields: ReadonlyArray<string> }>): Promise<Array<{ listId: string; entries: Array<{ id: string; label: string; values: Record<string, unknown> }> }>> };
  planPlaces?: { findFor(kind: "PLANNED_ACTIVITY", recordIds: readonly string[], tenantId: AuthenticatedContext["tenant"]["tenantId"]): Promise<Result<Map<string, Array<{ placeId: string }>>, DomainError>> };
}

/** Pack v3 carries by-place figures of open periods that have started, the latest two at most. */
const PACK_PLACE_PERIODS = 2;

/** What lets someone take a project pack: any way of recording. The parts they get follow the permission for each. */
const PACK_PERMISSIONS = ["indicator.update", "collection.submit", "activity.create", "evidence.upload", "workplan.update-own"] as const;

/** How far ahead the pack carries the person's own planned items. */
export const PACK_PLAN_DAYS_AHEAD = 14;

/**
 * What a phone needs to fill a project's forms with no connection: the open forms and the places list. Only people who may submit
 * records get it; it holds no records, no figures and no people, so a lost phone gives away the questions and place names only.
 */
export class GetOfflinePackHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly places: IPlaceRepository, private readonly clock: IClock, private readonly readers: OfflinePackReaders = {}, private readonly memberParameters?: IMemberParameters) {}

  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<OfflinePackDto, DomainError>> {
    // Anyone who can record something may take the pack; what is in it follows what they may record (below).
    if (!PACK_PERMISSIONS.some((p) => can(ctx, p))) return fail(DomainError.forbidden("You cannot record on this project"));
    const mayEnterNumbers = can(ctx, "indicator.update");
    // Forms, a person's facilities and the facts carried forward follow the right to submit records; the indicator list follows the right to enter numbers.
    const mayFillForms = can(ctx, "collection.submit") || mayEnterNumbers;
    const [listed, all] = await Promise.all([this.forms.listByProject(projectId, ctx.tenant.tenantId), this.places.list(ctx.tenant.tenantId)]);
    if (!listed.ok) return listed;
    if (!all.ok) return all;
    const registry = new PlaceRegistry(all.value.map(({ tenantId: _t, createdById: _c, archivedAt: _a, ...record }) => record));
    const dto: OfflinePackDto = {
      projectId,
      generatedAt: this.clock.now().toISOString(),
      // Forms and numbers are answered with the permission to enter numbers; without it they are simply not carried.
      forms: !mayFillForms ? [] : listed.value.filter((f) => f.status === "PUBLISHED").map((f) => ({
        // A phone is given only the questions this person may change (Phase 74.1): a hidden or read-only one is never sent to it.
        id: f.id, name: f.name, ...(f.description ? { description: f.description } : {}), fields: f.definition.fields.filter((q) => fieldGateOf(ctx, f.definition).editable(q.key)),
        ...(f.definition.constraints ? { constraints: f.definition.constraints } : {}), ...(f.definition.subject ? { subject: f.definition.subject } : {}),
        ...(f.definition.score ? { score: f.definition.score } : {}), ...(f.definition.languages ? { languages: f.definition.languages } : {}),
      })),
      places: all.value.filter((p) => !p.archived && p.archivedAt === undefined).map((p) => ({ id: p.id, name: p.name, path: registry.pathLabel(p.id), adminLevel: p.adminLevel, ...(p.facility ? { facility: true } : {}) })),
    };
    if (mayFillForms && this.readers.assessments) {
      const mine = await this.readers.assessments.assignments.listForAssignee(ctx.tenant.userId, ctx.tenant.tenantId, ["TO_DO", "IN_PROGRESS"]);
      if (!mine.ok) return mine;
      const open = mine.value.filter((a) => a.projectId === projectId);
      dto.assignments = open.map((a) => ({ id: a.id, formId: a.formId, placeId: a.placeId, status: a.status, ...(a.dueOn ? { dueOn: a.dueOn } : {}) }));
      const prefill: NonNullable<OfflinePackDto["prefill"]> = [];
      for (const a of open) {
        const form = listed.value.find((f) => f.id === a.formId);
        if (!form) continue;
        const before = await this.readers.assessments.records.listByPlace(a.formId, a.placeId, ctx.tenant.tenantId);
        // Only a visit this person may see, with the answers their role may view, goes onto a phone (Phase 74.1).
        const seen = before.ok ? recordsSeenBy(ctx, form.definition, before.value, "SEE", await parametersOf(this.memberParameters, ctx, form.projectId)) : [];
        const last = [...seen].reverse().find((r) => r.status === "ACCEPTED");
        if (!last) continue;
        const carried = prefillFromLast(form.definition, last.answers);
        if (carried.carried.length > 0) prefill.push({ formId: a.formId, placeId: a.placeId, values: carried.values });
      }
      dto.prefill = prefill;
    }

    if (mayFillForms && this.readers.listEntries) {
      // Only what a form copies from or narrows by travels with the phone (a lost phone gives away names and those answers, nothing more).
      const wanted = listFieldsToCarry(listed.value.filter((f) => f.status === "PUBLISHED").map((f) => f.definition.fields));
      if (wanted.size > 0) dto.listEntries = await this.readers.listEntries.read(ctx, [...wanted].map(([listId, fields]) => ({ listId, fields: [...fields] })));
    }

    if (this.readers.indicators && mayEnterNumbers) {
      const found = await this.readers.indicators.findByProject(projectId, ctx.tenant.tenantId);
      if (!found.ok) return found;
      dto.indicators = found.value
        .filter((i) => !i.formula)
        .map((i) => ({ id: i.id, code: i.code, name: i.name, type: String(i.type), disaggregationRequired: i.disaggregationRequired, ...(i.recordByPlace ? { recordByPlace: true } : {}), ...(i.placeLevel !== undefined ? { placeLevel: i.placeLevel } : {}), ...(i.unit ? { unit: i.unit } : {}), ...(i.frequency ? { frequency: i.frequency } : {}) }));
    }
    if (this.readers.periods) {
      const found = await this.readers.periods.findByProject(projectId, ctx.tenant.tenantId);
      if (!found.ok) return found;
      dto.periods = found.value.map((p) => ({ id: p.id, reportType: String(p.reportType), startDate: p.duration.start.toISOString().slice(0, 10), endDate: p.duration.end.toISOString().slice(0, 10), status: p.status.toString() }));
    }
    if (this.readers.myWeek && (can(ctx, "activity.create") || can(ctx, "workplan.update-own"))) {
      const today = toPlainDate(this.clock.now())!;
      const open = await this.readers.myWeek.openPlannedFor(ctx.tenant.userId, ctx.tenant.tenantId, addDays(today, PACK_PLAN_DAYS_AHEAD));
      if (!open.ok) return open;
      dto.plan = open.value
        .filter(({ item }) => item.projectId === projectId)
        .map(({ item }) => {
          const location = item.snapshot().location;
          return { id: item.id, title: item.title, plannedStart: item.plannedStart, plannedEnd: item.plannedEnd, status: item.status, ...(location ? { location } : {}) };
        })
        .sort((a, b) => a.plannedStart.localeCompare(b.plannedStart) || a.title.localeCompare(b.title));
      if (this.readers.planPlaces && dto.plan.length) {
        const links = await this.readers.planPlaces.findFor("PLANNED_ACTIVITY", dto.plan.map((p) => p.id), ctx.tenant.tenantId);
        if (!links.ok) return links;
        dto.plan = dto.plan.map((p) => ({ ...p, placeIds: (links.value.get(p.id) ?? []).map((l) => l.placeId) }));
      }
    }
    if (this.readers.entryPlaces) {
      const entry = await this.readers.entryPlaces.handle(ctx, projectId);
      if (!entry.ok) return entry;
      dto.entryPlaces = entry.value.map((r) => ({ placeId: r.placeId, name: r.name, path: r.path }));
    }
    // A person who sees only their own work (no project-wide view) carries the places of that work and the areas above them, not the whole
    // organisation's list: their facilities, the places the project's plan and areas name, and where their planned items are.
    if (!can(ctx, "results.view")) {
      const wanted = [
        ...(dto.assignments ?? []).map((a) => a.placeId),
        ...(dto.entryPlaces ?? []).map((e) => e.placeId),
        ...(dto.plan ?? []).flatMap((p) => p.placeIds ?? []),
      ];
      const keep = placeIdsWithAncestors(all.value.map((p) => ({ id: p.id, parentId: p.parentId })), wanted);
      dto.places = dto.places.filter((p) => keep.has(p.id));
    }
    if (mayEnterNumbers && this.readers.indicators && this.readers.placeSheet && dto.periods) {
      const found = await this.readers.indicators.findByProject(projectId, ctx.tenant.tenantId);
      if (!found.ok) return found;
      dto.indicatorPlaces = found.value.filter((i) => !i.formula && i.placeScope !== "PROJECT")
        .map((i) => ({ indicatorId: i.id, scope: i.placeScope, level: i.placeLevel ?? null, ...(i.placeIds.length ? { placeIds: i.placeIds } : {}) }));
      const today = this.clock.now().toISOString().slice(0, 10);
      const open = dto.periods.filter((p) => p.startDate <= today && !["APPROVED", "SUBMITTED", "CLOSED"].includes(p.status))
        .sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, PACK_PLACE_PERIODS);
      const cells: NonNullable<OfflinePackDto["placeCells"]> = [];
      for (const period of open) {
        const sheet = await this.readers.placeSheet.handle(ctx, { projectId, periodId: period.id });
        if (!sheet.ok) continue;
        sheet.value.rows.forEach((row, r) => sheet.value.columns.forEach((col, c) => {
          const cell = sheet.value.cells[r]?.[c];
          if (!cell || typeof cell === "string") return;
          cells.push({ periodId: period.id, indicatorId: col.indicatorId, placeId: row.placeId, value: cell.value, locked: col.lock !== null, ...(col.lock ? { lockReason: col.lock } : {}) });
        }));
      }
      dto.placeCells = cells;
    }
    return ok(dto);
  }
}

/**
 * "Create a form from this indicator" (Phase 36): drafts the usual questions for an indicator that is a total of records and
 * saves them as a DRAFT through the ordinary save, so every form rule still applies. Nothing is published; a person reviews it.
 */
export class CreateFormFromIndicatorHandler {
  constructor(private readonly indicators: IIndicatorRepository, private readonly save: Pick<SaveCollectionFormHandler, "handle">) {}

  async handle(ctx: AuthenticatedContext, indicatorId: string): Promise<Result<{ id: string; notes: string[] }, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot design forms"));
    const found = await this.indicators.findById(indicatorId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Indicator", indicatorId));
    const ind = found.value;
    const draft = formFromIndicator({
      id: ind.id, code: ind.code, name: ind.name, unit: ind.unit,
      aggregation: effectiveIndicatorSemantics({ type: ind.type, name: ind.name, unit: ind.unit, semantics: ind.semantics }).aggregation,
      isCalculated: Boolean(ind.formula),
    });
    if (!draft.ok) return fail(DomainError.validation(draft.reason));
    const saved = await this.save.handle(ctx, { projectId: ind.projectId, name: draft.name, fields: draft.fields, mappings: draft.mappings } as SaveCollectionFormInput);
    if (!saved.ok) return saved;
    return ok({ id: saved.value.id, notes: draft.notes });
  }
}
