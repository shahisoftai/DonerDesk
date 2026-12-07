import {
  DomainError, checkCodebook, checkSource, isDismissed, makeExcerpt, suggestCodes, themeSummary,
  type Code, type CodeSuggestion, type Coding, type Dismissal, type QualSource, type Result, type Theme,
} from "@donordesk/domain";
import type { AddCodingInput, AddSourceInput, DismissSuggestionInput, SaveCodebookInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import { docsOf, fail, ok, record, type MealDeps } from "./common.js";

/** Qualitative analysis (Phase 70.3). A passage is the words as they stand in the source; a theme is shown with its quotes; suggestions are only proposals. */
interface CodebookDoc { codes: Code[] }
type SourceDoc = Omit<QualSource, "id"> & { codings: Coding[]; /** Suggestions a person said are not right. Older sources have none. */ dismissed?: Dismissal[] };
const book = (d: MealDeps) => docsOf<CodebookDoc>(d, "QUAL_CODEBOOK");
const sources = (d: MealDeps) => docsOf<SourceDoc>(d, "QUAL_SOURCE");
const BOOK_ID = (projectId: string) => `codebook:${projectId}`;
const DENY = "You cannot code qualitative data";

async function loadBook(d: MealDeps, ctx: AuthenticatedContext, projectId: string) {
  const r = await book(d).load(ctx.tenant.tenantId, projectId, BOOK_ID(projectId));
  return r.ok ? { rec: r.value, codes: (r.value.doc as unknown as CodebookDoc).codes } : { rec: null, codes: [] as Code[] };
}

export class GetCodebookHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ codes: Code[]; updatedAt: string | null }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const b = await loadBook(this.d, ctx, projectId);
    return ok({ codes: b.codes, updatedAt: b.rec?.updatedAt.toISOString() ?? null });
  }
}

export class SaveCodebookHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, input: SaveCodebookInput): Promise<Result<{ updatedAt: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const codes: Code[] = input.codes.map((c) => ({ id: c.id, name: c.name.trim(), parentId: c.parentId, keywords: c.keywords.map((k) => k.trim()).filter(Boolean) }));
    const checked = checkCodebook(codes);
    if (!checked.ok) return fail(DomainError.validation(checked.message));
    const docs = book(this.d), existing = await loadBook(this.d, ctx, projectId);
    if (existing.rec && input.expectedUpdatedAt && input.expectedUpdatedAt !== existing.rec.updatedAt.toISOString()) return fail(DomainError.conflict("Someone else has changed the codebook. Reload to see their version."));
    const saved = existing.rec ? await docs.save(existing.rec, { codes }) : await docs.create(ctx.tenant.tenantId, projectId, { codes }, { id: BOOK_ID(projectId) });
    if (!saved.ok) return saved;
    await record(this.d, ctx, projectId, "qualitative.codebook_saved", "codebook", BOOK_ID(projectId));
    return ok({ updatedAt: saved.value.updatedAt.toISOString() });
  }
}

export class AddSourceHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, input: AddSourceInput): Promise<Result<{ id: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const checked = checkSource(input);
    if (!checked.ok) return fail(DomainError.validation(checked.message));
    const doc: SourceDoc = { title: input.title.trim(), kind: input.kind as QualSource["kind"], text: input.text, consent: true, placeId: input.placeId ?? null, on: input.on ?? null, codings: [] };
    const made = await sources(this.d).create(ctx.tenant.tenantId, projectId, doc, { ownerId: ctx.tenant.userId });
    if (!made.ok) return made;
    await record(this.d, ctx, projectId, "qualitative.source_added", "qual_source", made.value.id);
    return ok({ id: made.value.id });
  }
}

export interface SourceSummary { id: string; title: string; kind: string; codings: number; characters: number }
export class ListSourcesHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ sources: SourceSummary[] }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const listed = await sources(this.d).list(ctx.tenant.tenantId, projectId);
    return listed.ok ? ok({ sources: listed.value.map((r) => { const s = r.doc as unknown as SourceDoc; return { id: r.id, title: s.title, kind: s.kind, codings: s.codings.length, characters: s.text.length }; }) }) : listed;
  }
}

export class GetSourceHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, id: string): Promise<Result<{ source: QualSource; codings: Coding[]; suggestions: CodeSuggestion[]; dismissedCount: number }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const rec = await sources(this.d).load(ctx.tenant.tenantId, projectId, id);
    if (!rec.ok) return rec;
    const s = rec.value.doc as unknown as SourceDoc;
    const { codes } = await loadBook(this.d, ctx, projectId);
    const done = new Set(s.codings.map((c) => `${c.codeId}:${c.excerpt.start}:${c.excerpt.end}`));
    const dismissed = s.dismissed ?? [];
    const offered = suggestCodes({ id, text: s.text }, codes).filter((x) => !done.has(`${x.codeId}:${x.excerpt.start}:${x.excerpt.end}`));
    const suggestions = offered.filter((x) => !isDismissed(x, dismissed));
    return ok({ source: { id, title: s.title, kind: s.kind, text: s.text, consent: s.consent, placeId: s.placeId, on: s.on }, codings: s.codings, suggestions, dismissedCount: offered.length - suggestions.length });
  }
}

export class AddCodingHandler {
  constructor(private readonly d: MealDeps) {}
  /** A person codes a passage by position, or accepts a suggestion. The quote is cut from the source here, so it can never differ from it. */
  async handle(ctx: AuthenticatedContext, projectId: string, sourceId: string, input: AddCodingInput & { fromSuggestion?: boolean }): Promise<Result<{ id: string }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const docs = sources(this.d), rec = await docs.load(ctx.tenant.tenantId, projectId, sourceId);
    if (!rec.ok) return rec;
    const s = docs.docOf(rec.value);
    const { codes } = await loadBook(this.d, ctx, projectId);
    if (!codes.some((c) => c.id === input.codeId)) return fail(DomainError.validation("Choose a code from the codebook."));
    const ex = makeExcerpt({ id: sourceId, text: s.text }, input.start, input.end);
    if (!ex.ok) return fail(DomainError.validation(ex.message));
    if (s.codings.some((c) => c.codeId === input.codeId && c.excerpt.start === input.start && c.excerpt.end === input.end)) return fail(DomainError.conflict("That passage already has this code."));
    const coding: Coding = { id: this.d.ids.generate(), codeId: input.codeId, excerpt: ex.value, by: input.fromSuggestion ? "ACCEPTED_SUGGESTION" : "PERSON" };
    const saved = await docs.save(rec.value, { ...s, codings: [...s.codings, coding] });
    if (!saved.ok) return saved;
    await record(this.d, ctx, projectId, "qualitative.coded", "qual_source", sourceId);
    return ok({ id: coding.id });
  }
}

export class DismissSuggestionHandler {
  constructor(private readonly d: MealDeps) {}
  /** "Not this one": the suggestion is not offered again for that passage under that code. The text and its codings are untouched. */
  async handle(ctx: AuthenticatedContext, projectId: string, sourceId: string, input: DismissSuggestionInput): Promise<Result<void, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const docs = sources(this.d), rec = await docs.load(ctx.tenant.tenantId, projectId, sourceId);
    if (!rec.ok) return rec;
    const s = docs.docOf(rec.value);
    if (!makeExcerpt({ id: sourceId, text: s.text }, input.start, input.end).ok) return fail(DomainError.validation("That passage is not in this text."));
    const dismissed = s.dismissed ?? [];
    if (dismissed.some((x) => x.codeId === input.codeId && x.start === input.start && x.end === input.end)) return ok(undefined);
    const saved = await docs.save(rec.value, { ...s, dismissed: [...dismissed, { codeId: input.codeId, start: input.start, end: input.end }] });
    return saved.ok ? ok(undefined) : saved;
  }
}

export class RestoreDismissedHandler {
  constructor(private readonly d: MealDeps) {}
  /** Brings every dismissed suggestion of this text back, for the person who dismissed one by mistake. */
  async handle(ctx: AuthenticatedContext, projectId: string, sourceId: string): Promise<Result<void, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const docs = sources(this.d), rec = await docs.load(ctx.tenant.tenantId, projectId, sourceId);
    if (!rec.ok) return rec;
    const saved = await docs.save(rec.value, { ...docs.docOf(rec.value), dismissed: [] });
    return saved.ok ? ok(undefined) : saved;
  }
}

export class RemoveCodingHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string, sourceId: string, codingId: string): Promise<Result<void, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const docs = sources(this.d), rec = await docs.load(ctx.tenant.tenantId, projectId, sourceId);
    if (!rec.ok) return rec;
    const s = docs.docOf(rec.value);
    const saved = await docs.save(rec.value, { ...s, codings: s.codings.filter((c) => c.id !== codingId) });
    return saved.ok ? ok(undefined) : saved;
  }
}

export class GetThemesHandler {
  constructor(private readonly d: MealDeps) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<{ themes: Theme[]; sources: number }, DomainError>> {
    const allowed = await this.d.access.require(ctx, projectId, "meal.manage", DENY);
    if (!allowed.ok) return allowed;
    const [listed, b] = await Promise.all([sources(this.d).list(ctx.tenant.tenantId, projectId), loadBook(this.d, ctx, projectId)]);
    if (!listed.ok) return listed;
    const codings = listed.value.flatMap((r) => (r.doc as unknown as SourceDoc).codings);
    return ok({ themes: themeSummary(b.codes, codings), sources: listed.value.length });
  }
}
