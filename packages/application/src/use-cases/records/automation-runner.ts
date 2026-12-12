import { MAX_CHAIN, dueByDate, planRun, type EntryEvent, type PlannedAction } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IClock } from "../../ports/core.js";
import type { IEntryReader, IListReader, StoredEntry, StoredList } from "../../ports/records.js";
import type { IAutomationStore, StoredAutomation } from "../../ports/records-extras.js";
import type { IPersonNotifier } from "../../ports/reminders.js";
import type { RecordWritePath } from "./record-write-path.js";
import type { EntryWriteHook } from "./records-shared.js";
import { allLiveEntries } from "./bulk-read.js";

/**
 * Runs "when ... then ..." rules after an entry was written. Every action goes through the one write path, so validation, access rules and
 * closed periods apply to what a rule does (ActivityInfo's automations skip them). A failing action is logged against the rule and never
 * fails the change that set it off. A chain stops at `MAX_CHAIN`, so a rule cannot set itself off for ever.
 */
export class AutomationRunner implements EntryWriteHook {
  private path: RecordWritePath | null = null;
  constructor(private readonly store: IAutomationStore, private readonly lists: IListReader, private readonly entryReader: IEntryReader, private readonly notifier: IPersonNotifier | null, private readonly clock: IClock) {}

  /** The write path is made with this runner as a hook, so it is given back once both exist. */
  bind(path: RecordWritePath): void { this.path = path; }

  async after(ctx: AuthenticatedContext, list: StoredList, event: EntryEvent, entry: StoredEntry, chain: number): Promise<void> {
    if (chain >= MAX_CHAIN) return;
    const found = await this.store.forList(ctx.tenant.tenantId, list.id);
    if (!found.ok) return;
    const labels = Object.fromEntries(list.definition.fields.map((f) => [f.key, f.label]));
    for (const a of found.value) await this.runAll(ctx, list, a, planRun(a, event, labels), entry, chain);
  }

  /** Date rules: called by the hourly run for one organisation, once per entry per day. */
  async runDate(ctx: AuthenticatedContext, today: string): Promise<{ ran: number }> {
    const all = await this.store.all(ctx.tenant.tenantId);
    if (!all.ok) return { ran: 0 };
    let ran = 0;
    for (const a of all.value.filter((x) => x.active && x.trigger.kind === "DATE_APPROACHES")) {
      const list = await this.lists.findById(ctx.tenant.tenantId, a.listId);
      if (!list.ok || !list.value || list.value.retiredAt) continue;
      const entries = await allLiveEntries({ entries: this.entryReader }, ctx.tenant.tenantId, a.listId);
      if (!entries.ok) continue;
      const labels = Object.fromEntries(list.value.definition.fields.map((f) => [f.key, f.label]));
      for (const e of dueByDate(a, entries.value, today)) {
        const done = await this.store.ranToday(ctx.tenant.tenantId, a.id, e.id, today);
        if (done.ok && done.value) continue;
        await this.runAll(ctx, list.value, a, planRun({ ...a, trigger: { ...a.trigger, kind: "ENTRY_CHANGED" } }, { kind: "CHANGED", before: e.values, after: e.values }, labels), e, 0);
        ran += 1;
      }
    }
    return { ran };
  }

  private async runAll(ctx: AuthenticatedContext, list: StoredList, a: StoredAutomation, planned: PlannedAction[], entry: StoredEntry, chain: number): Promise<void> {
    for (const p of planned) {
      try {
        const note = await this.runOne(ctx, list, p, entry, chain);
        await this.store.log(ctx.tenant.tenantId, { automationId: a.id, entryId: entry.id, at: this.clock.now(), ok: true, note });
      } catch (e) {
        await this.store.log(ctx.tenant.tenantId, { automationId: a.id, entryId: entry.id, at: this.clock.now(), ok: false, note: e instanceof Error ? e.message : "It could not be done." });
      }
    }
  }

  private async runOne(ctx: AuthenticatedContext, list: StoredList, p: PlannedAction, entry: StoredEntry, chain: number): Promise<string> {
    const a = p.action;
    if (a.kind === "NOTIFY") {
      const to = a.to === "ENTRY_CREATOR" ? entry.createdById : a.to;
      await this.notifier?.send({ tenantId: ctx.tenant.tenantId, recipientId: to, type: "ASSIGNMENT", title: list.name, message: p.resolved.message ?? a.message, relatedEntityType: "list_entry", relatedEntityId: entry.id, urgent: false });
      return `Told ${to}`;
    }
    if (!this.path) throw new Error("The write path is not ready.");
    if (a.kind === "SET_ANSWER") {
      const r = await this.path.write(ctx, list, { entryId: entry.id, answers: { ...entry.values, [a.field]: a.value }, expectedVersion: entry.version, via: "AUTOMATION", chain: chain + 1 });
      if (!r.ok) throw new Error(r.error.message);
      return `Set ${a.field}`;
    }
    const target = await this.lists.findById(ctx.tenant.tenantId, a.listId);
    if (!target.ok || !target.value || target.value.retiredAt) throw new Error("The list to add to is gone.");
    const r = await this.path.write(ctx, target.value, { answers: p.resolved.answers ?? {}, via: "AUTOMATION", chain: chain + 1 });
    if (!r.ok) throw new Error(r.error.message);
    return `Added an entry to ${target.value.name}`;
  }
}
