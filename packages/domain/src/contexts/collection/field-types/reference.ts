import { ENTRY_ID, type FormField } from "../form-model.js";
import { bad, ok, type FieldCtx, type FieldTypeDef } from "./contract.js";

const at = (f: FormField, ctx: FieldCtx): string => ctx.prefix + f.key;

/** The shape of a chosen entry. Whether it still exists, and may be seen, is the write path's check (`ILinkIndex`), not the form's. */
function entryIds(f: FormField, raw: unknown, ctx: FieldCtx): { ids?: string[]; problem?: ReturnType<typeof bad> } {
  const list = (Array.isArray(raw) ? raw : [raw]).map((x) => String(x).trim()).filter((x) => x !== "");
  const wrong = list.find((id) => !ENTRY_ID.test(id));
  if (wrong !== undefined) return { problem: bad(at(f, ctx), `${f.label}: choose an entry from the list.`, "REFERENCE", { label: f.label }) };
  return { ids: [...new Set(list)] };
}

function listProblems(f: FormField): string[] {
  const out: string[] = [];
  if (!f.list) out.push(`"${f.label}" needs a list to choose from.`);
  if (f.maxChoices !== undefined && (!Number.isInteger(f.maxChoices) || f.maxChoices < 1)) out.push(`"${f.label}": the most entries to choose must be 1 or more.`);
  return out;
}

const REFERENCE: FieldTypeDef = {
  asks: true,
  validate(f, raw, ctx) {
    const { ids, problem } = entryIds(f, raw, ctx);
    if (problem) return problem;
    if ((ids ?? []).length !== 1) return bad(at(f, ctx), `${f.label}: choose one entry.`, "REFERENCE", { label: f.label });
    return ok(ids![0]);
  },
  checkDefinition(f, ctx) {
    const out = listProblems(f);
    if (f.narrowBy && !ctx.earlier.has(f.narrowBy.by)) out.push(`"${f.label}" can only be narrowed by an earlier question.`);
    return out;
  },
};

const MULTI_REFERENCE: FieldTypeDef = {
  asks: true,
  validate(f, raw, ctx) {
    const { ids, problem } = entryIds(f, raw, ctx);
    if (problem) return problem;
    if (f.maxChoices !== undefined && ids!.length > f.maxChoices) {
      return bad(at(f, ctx), `${f.label}: choose at most ${f.maxChoices}.`, "CHOICES_MAX", { label: f.label, max: f.maxChoices });
    }
    return ok(ids);
  },
  checkDefinition: (f) => listProblems(f),
};

/**
 * A value copied from the entry a person picked (Phase 73.2). Read-only: the server writes it as a snapshot ({ value, entryId, version })
 * after validation (`LookupResolver`), so anything sent is ignored and a later change to the entry never rewrites an old record.
 */
const LOOKED_UP: FieldTypeDef = {
  asks: true,
  computed: true,
  validate: () => ok(undefined),
  checkDefinition(f, ctx) {
    if (!f.lookup) return [`"${f.label}" needs the question it copies from and the answer to copy.`];
    return ctx.earlier.has(f.lookup.from) ? [] : [`"${f.label}" can only copy from an earlier "choose from a list" question.`];
  },
};

export const REFERENCE_FIELD_TYPES = { REFERENCE, MULTI_REFERENCE, LOOKED_UP } as const;

/**
 * What a phone must carry to fill these forms without a signal: for each list a form chooses from, the list's questions the form narrows
 * by or copies from. A list a form chooses from with nothing copied still appears (its entries are needed to pick). Lives with the
 * reference types so no other code branches on a type's name.
 */
export function listFieldsToCarry(forms: ReadonlyArray<ReadonlyArray<FormField>>): Map<string, Set<string>> {
  const wanted = new Map<string, Set<string>>();
  for (const fields of forms) for (const f of fields) {
    if (!REFERENCE_KINDS.has(f.type) || !f.list) continue;
    const set = wanted.get(f.list) ?? new Set<string>();
    if (f.narrowBy) set.add(f.narrowBy.field);
    for (const g of fields) if (g.type === "LOOKED_UP" && g.lookup?.from === f.key) set.add(g.lookup.field);
    wanted.set(f.list, set);
  }
  return wanted;
}
const REFERENCE_KINDS: ReadonlySet<FormField["type"]> = new Set(["REFERENCE", "MULTI_REFERENCE"]);
