import { createHash, randomBytes } from "node:crypto";
import { DomainError, planFacilityConvergence, planFormConvergence, type PlaceRecord, type Result, type TenantId } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IFacilityFieldRepository } from "../../ports/facility-fields.js";
import type { ICollectionFormRepository, ICollectionRecordRepository } from "../../ports/collection.js";
import type { IPlaceRepository } from "../../ports/places.js";
import type { StoredList } from "../../ports/records.js";
import type { IEntryLinkStore, StoredEntryLink } from "../../ports/records-extras.js";
import type { CreateListHandler } from "./list-handlers.js";
import type { RecordWritePath } from "./record-write-path.js";
import { can, fail, loadList, ok, type EntryDeps, type ListDeps } from "./records-shared.js";

const sha256 = (v: string): string => createHash("sha256").update(v).digest("hex");

/* ---------- Facility registry onto lists (72.10, first module): dry run first, apply only on purpose ---------- */

type ConvDeps = { places: IPlaceRepository; fields: IFacilityFieldRepository; lists: ListDeps["lists"] };

async function planOf(deps: ConvDeps, ctx: AuthenticatedContext) {
  if (!can(ctx, "org.manage") && ctx.tenant.role !== "ADMIN") return fail<never>(DomainError.forbidden("Only an administrator can move the facility register onto a list"));
  const [places, fields] = await Promise.all([deps.places.list(ctx.tenant.tenantId), deps.fields.find(ctx.tenant.tenantId)]);
  if (!places.ok) return places;
  if (!fields.ok) return fields;
  return ok(planFacilityConvergence(places.value as unknown as Array<PlaceRecord & { id: string }>, fields.value));
}

export class PlanFacilityConvergenceHandler {
  constructor(private readonly deps: ConvDeps) {}
  async handle(ctx: AuthenticatedContext) {
    const p = await planOf(this.deps, ctx);
    if (!p.ok) return p;
    const all = await this.deps.lists.listAll(ctx.tenant.tenantId);
    return ok({ facilities: p.value.entries.length, skipped: p.value.skipped, fields: p.value.design.fields.map((f) => f.label), alreadyMade: all.ok && all.value.some((l) => l.name === "Facilities" && !l.retiredAt) });
  }
}

/** Makes the Facilities list and one entry per facility (entry id = place id, so a second run stores nothing twice). The register itself is not changed. */
export class ApplyFacilityConvergenceHandler {
  constructor(private readonly deps: ConvDeps, private readonly create: CreateListHandler, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext): Promise<Result<{ list: string; added: number; skipped: number }, DomainError>> {
    const p = await planOf(this.deps, ctx);
    if (!p.ok) return p;
    const all = await this.deps.lists.listAll(ctx.tenant.tenantId);
    if (!all.ok) return all;
    let list: StoredList | undefined = all.value.find((l) => l.name === "Facilities" && !l.retiredAt);
    if (!list) {
      const made = await this.create.handle(ctx, { name: p.value.design.name, noun: p.value.design.noun, definition: { fields: p.value.design.fields }, displayFields: p.value.design.displayFields });
      if (!made.ok) return made;
      list = made.value;
    }
    let added = 0;
    for (const e of p.value.entries) {
      const w = await this.path.write(ctx, list, { entryId: e.entryId, answers: e.values, via: "IMPORT" });
      if (w.ok) added += 1;
      else if (!/already|retired/i.test(w.error.message) && w.error.code !== "CONFLICT") return fail(DomainError.validation(`${e.values["name"] as string}: ${w.error.message}`));
    }
    return ok({ list: list.id, added, skipped: p.value.skipped.length });
  }
}

/* ---------- A form's records onto a list (72.10, second module): dry run first, apply only on purpose ---------- */

type FormConvDeps = { forms: ICollectionFormRepository; records: ICollectionRecordRepository; lists: ListDeps["lists"] };

async function formPlanOf(deps: FormConvDeps, ctx: AuthenticatedContext, formId: string) {
  if (!can(ctx, "org.manage") && ctx.tenant.role !== "ADMIN") return fail<never>(DomainError.forbidden("Only an administrator can move a form's records onto a list"));
  const form = await deps.forms.findById(formId, ctx.tenant.tenantId);
  if (!form.ok) return form;
  if (!form.value) return fail<never>(DomainError.notFound("Form", formId));
  const records = await deps.records.listByForm(formId, ctx.tenant.tenantId);
  if (!records.ok) return records;
  const def = form.value.definition;
  return ok({ form: form.value, plan: planFormConvergence({ name: form.value.name, definition: def, subject: def.subject, hasScore: !!def.score }, records.value.map((r) => ({ id: r.id, status: r.status, answers: r.answers }))) });
}
const listNameOf = (formName: string) => `${formName} (records)`;

export class PlanFormConvergenceHandler {
  constructor(private readonly deps: FormConvDeps) {}
  async handle(ctx: AuthenticatedContext, formId: string) {
    const p = await formPlanOf(this.deps, ctx, formId);
    if (!p.ok) return p;
    const all = await this.deps.lists.listAll(ctx.tenant.tenantId);
    return ok({ records: p.value.plan.entries.length, notAccepted: p.value.plan.notAccepted, leftOut: p.value.plan.leftOutQuestions, notCarried: p.value.plan.notCarried,
      listName: listNameOf(p.value.form.name), alreadyMade: all.ok && all.value.some((l) => l.name === listNameOf(p.value.form.name) && !l.retiredAt) });
  }
}

/** Makes a list from the form's questions and one entry per accepted record (entry id = record id, so a second run stores nothing twice). The form and its records are not changed. */
export class ApplyFormConvergenceHandler {
  constructor(private readonly deps: FormConvDeps, private readonly create: CreateListHandler, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, formId: string): Promise<Result<{ list: string; added: number; refused: Array<{ record: string; why: string }> }, DomainError>> {
    const p = await formPlanOf(this.deps, ctx, formId);
    if (!p.ok) return p;
    const name = listNameOf(p.value.form.name);
    const all = await this.deps.lists.listAll(ctx.tenant.tenantId);
    if (!all.ok) return all;
    let list: StoredList | undefined = all.value.find((l) => l.name === name && !l.retiredAt);
    if (!list) {
      const d = p.value.plan.design;
      const made = await this.create.handle(ctx, { name, noun: d.noun, definition: { fields: d.fields }, displayFields: d.displayFields });
      if (!made.ok) return made;
      list = made.value;
    }
    let added = 0;
    const refused: Array<{ record: string; why: string }> = [];
    for (const e of p.value.plan.entries) {
      const w = await this.path.write(ctx, list, { entryId: e.entryId, answers: e.values, via: "IMPORT" });
      if (w.ok) added += 1;
      else if (!/already|retired/i.test(w.error.message) && w.error.code !== "CONFLICT") refused.push({ record: e.entryId, why: w.error.message });
    }
    return ok({ list: list.id, added, refused });
  }
}

/* ---------- Public "add an entry" links (72.3): only a hash of the token is kept ---------- */

type LinkDeps = Pick<ListDeps, "lists" | "audit" | "clock" | "ids" | "rules"> & { links: IEntryLinkStore };
const PUBLIC_TYPES = new Set(["TEXT", "NUMBER", "DATE", "SELECT", "MULTI_SELECT", "YES_NO", "GPS"]);
const publicFields = (l: StoredList) => l.definition.fields.filter((f) => PUBLIC_TYPES.has(f.type) && !f.reviewerOnly && !f.hideFromEntry);

export class CreateEntryLinkHandler {
  constructor(private readonly deps: LinkDeps) {}
  async handle(ctx: AuthenticatedContext, listId: string, input: { label: string; days: number }): Promise<Result<{ id: string; token: string; expiresAt: Date }, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can share one"));
    const list = await loadList(this.deps, ctx, listId);
    if (!list.ok) return list;
    if (list.value.restricted) return fail(DomainError.validation("A list of personal data cannot be shared through a link."));
    const needs = list.value.definition.fields.find((f) => f.required && !PUBLIC_TYPES.has(f.type) && f.type !== "SECTION" && f.type !== "NOTE");
    if (needs) return fail(DomainError.validation(`"${needs.label}" must be answered but cannot be asked on a public link (it chooses from a list, or is a file). Make it optional first.`));
    if (input.days < 1 || input.days > 180) return fail(DomainError.validation("A link can last 1 to 180 days."));
    const token = randomBytes(24).toString("base64url");
    const now = this.deps.clock.now();
    const link: StoredEntryLink = { id: this.deps.ids.generate(), tenantId: ctx.tenant.tenantId, listId, label: input.label.trim().slice(0, 120) || list.value.name, tokenHash: sha256(token), createdById: ctx.tenant.userId, createdAt: now, expiresAt: new Date(now.getTime() + input.days * 86_400_000) };
    const saved = await this.deps.links.create(link);
    if (!saved.ok) return saved;
    await this.deps.audit.record({ tenantId: link.tenantId, actorId: ctx.tenant.userId, eventType: "list.link.created", entityType: "list", entityId: listId, newValue: JSON.stringify({ id: link.id, days: input.days }) });
    return ok({ id: link.id, token, expiresAt: link.expiresAt });
  }
}

export class ListEntryLinksHandler {
  constructor(private readonly deps: LinkDeps) {}
  async handle(ctx: AuthenticatedContext, listId: string): Promise<Result<Array<Omit<StoredEntryLink, "tokenHash">>, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can see its links"));
    const r = await this.deps.links.forList(ctx.tenant.tenantId, listId);
    return r.ok ? ok(r.value.map(({ tokenHash: _h, ...rest }) => rest)) : r;
  }
}

export class RevokeEntryLinkHandler {
  constructor(private readonly deps: LinkDeps) {}
  async handle(ctx: AuthenticatedContext, id: string): Promise<Result<void, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can stop a link"));
    return this.deps.links.revoke(ctx.tenant.tenantId, id, this.deps.clock.now());
  }
}

/** Public: a visitor holds a token and no organisation. Every unusable case is the same "not found". */
export class ResolveEntryLinkHandler {
  constructor(private readonly links: IEntryLinkStore, private readonly clock: { now(): Date }) {}
  async handle(token: string): Promise<Result<{ tenantId: TenantId; listId: string; linkId: string }, DomainError>> {
    const found = await this.links.findByTokenHash(sha256(token));
    const l = found.ok ? found.value : null;
    if (!l || l.revokedAt || l.expiresAt.getTime() <= this.clock.now().getTime()) return fail(DomainError.notFound("Link", "unknown"));
    return ok({ tenantId: l.tenantId, listId: l.listId, linkId: l.id });
  }
}

type PublicDeps = Pick<EntryDeps, "lists" | "rules">;
export class PublicEntryFormHandler {
  constructor(private readonly deps: PublicDeps) {}
  async handle(ctx: AuthenticatedContext, listId: string): Promise<Result<{ name: string; noun: string; fields: StoredList["definition"]["fields"] }, DomainError>> {
    const l = await loadList(this.deps, ctx, listId);
    return l.ok ? ok({ name: l.value.name, noun: l.value.noun ?? "entry", fields: publicFields(l.value) }) : l;
  }
}

/** A visitor adds an entry. They may answer only what the form shows; the list's own checks and "no repeats" still apply. */
export class PublicSubmitEntryHandler {
  constructor(private readonly deps: PublicDeps, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, listId: string, answers: Record<string, unknown>, entryId?: string): Promise<Result<{ id: string }, DomainError>> {
    const l = await loadList(this.deps, ctx, listId);
    if (!l.ok) return l;
    const allowed = new Set(publicFields(l.value).map((f) => f.key));
    const clean = Object.fromEntries(Object.entries(answers).filter(([k]) => allowed.has(k)));
    const w = await this.path.write(ctx, l.value, { answers: clean, via: "LINK", ...(entryId ? { entryId } : {}) });
    return w.ok ? ok({ id: w.value.id }) : w;
  }
}

/* ---------- Offline sync (72.3): both versions are shown on a clash; nothing is overwritten silently ---------- */

export interface EntrySyncItem { entryId: string; listId: string; answers: Record<string, unknown>; baseVersion?: number | undefined }
export interface EntrySyncResult { entryId: string; status: "SAVED" | "CONFLICT" | "REFUSED"; message?: string; theirs?: Record<string, unknown>; theirVersion?: number }

export class SyncEntriesHandler {
  constructor(private readonly deps: Pick<EntryDeps, "lists" | "rules">, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, items: ReadonlyArray<EntrySyncItem>): Promise<Result<EntrySyncResult[], DomainError>> {
    if (items.length === 0 || items.length > 500) return fail(DomainError.validation("Send between 1 and 500 entries at a time."));
    const out: EntrySyncResult[] = [];
    for (const it of items) {
      const list = await loadList(this.deps, ctx, it.listId);
      if (!list.ok) { out.push({ entryId: it.entryId, status: "REFUSED", message: list.error.message }); continue; }
      const w = await this.path.write(ctx, list.value, { entryId: it.entryId, answers: it.answers, via: "OFFLINE", ...(it.baseVersion !== undefined ? { expectedVersion: it.baseVersion } : {}) });
      if (w.ok) out.push({ entryId: it.entryId, status: "SAVED" });
      else if (w.error.code === "CONFLICT") out.push({ entryId: it.entryId, status: "CONFLICT", message: w.error.message, ...(w.error.details?.["theirs"] ? { theirs: w.error.details["theirs"] as Record<string, unknown>, theirVersion: w.error.details["theirVersion"] as number } : {}) });
      else out.push({ entryId: it.entryId, status: "REFUSED", message: w.error.message });
    }
    return ok(out);
  }
}
