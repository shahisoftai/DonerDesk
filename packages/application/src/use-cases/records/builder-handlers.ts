import { DomainError, TEMPLATE_DEFS, parseXlsForm, proposeListFromSheet, resolveTemplateLists, splitDelimited, templateOf, type ProposedList, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { StoredList } from "../../ports/records.js";
import type { CreateListHandler } from "./list-handlers.js";
import { can, fail, ok } from "./records-shared.js";

const guard = (ctx: AuthenticatedContext): Result<true, DomainError> => (can(ctx, "list.design") ? ok(true) : fail(DomainError.forbidden("Only someone who designs lists can start a list")));

export class StarterTemplatesHandler {
  handle(): Array<{ key: string; name: string; about: string; lists: string[] }> { return TEMPLATE_DEFS.map((t) => ({ key: t.key, name: t.name, about: t.about, lists: t.lists.map((l) => l.name) })); }
}

/** Makes the lists of a starter set in order, putting each real list id where a question chooses from another list of the set. */
export class ApplyTemplateHandler {
  constructor(private readonly create: CreateListHandler) {}
  async handle(ctx: AuthenticatedContext, key: string): Promise<Result<StoredList[], DomainError>> {
    const g = guard(ctx); if (!g.ok) return g;
    const t = templateOf(key);
    if (!t) return fail(DomainError.notFound("Template", key));
    const ids: Record<string, string> = {};
    const made: StoredList[] = [];
    for (const l of t.lists) {
      const r = await this.create.handle(ctx, { name: l.name, noun: l.noun, definition: { fields: resolveTemplateLists(l, ids) }, ...(l.noRepeats ? { noRepeats: l.noRepeats } : {}), ...(l.displayFields ? { displayFields: l.displayFields } : {}) });
      if (!r.ok) return fail(DomainError.validation(`${l.name}: ${r.error.message}${made.length ? ` ${made.map((m) => m.name).join(", ")} were already made.` : ""}`));
      ids[l.key] = r.value.id;
      made.push(r.value);
    }
    return ok(made);
  }
}

/** Reads pasted or uploaded sheet text (tab or comma separated) into a proposed list. Nothing is made until the person says so. */
export class ProposeFromSheetHandler {
  handle(ctx: AuthenticatedContext, name: string, text: string): Result<ProposedList, DomainError> {
    const g = guard(ctx); if (!g.ok) return g;
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
    if (lines.length < 2) return fail(DomainError.validation("Paste a sheet with a heading row and at least one row of answers."));
    const delimiter = lines[0]!.includes("\t") ? "\t" : lines[0]!.includes(";") && !lines[0]!.includes(",") ? ";" : ",";
    const rows = lines.map((l) => splitDelimited(l, delimiter));
    return ok(proposeListFromSheet(name, rows[0]!, rows.slice(1, 501)));
  }
}

export class ProposeFromXlsFormHandler {
  handle(ctx: AuthenticatedContext, name: string, survey: ReadonlyArray<Readonly<Record<string, string>>>, choices: ReadonlyArray<Readonly<Record<string, string>>>): Result<ProposedList, DomainError> {
    const g = guard(ctx); if (!g.ok) return g;
    if (survey.length === 0) return fail(DomainError.validation("The survey sheet has no questions."));
    return ok(parseXlsForm(name, survey, choices));
  }
}
