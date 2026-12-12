import { DomainError, automationProblems, type Automation, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { AutomationRunRow, IAutomationStore, StoredAutomation } from "../../ports/records-extras.js";
import type { AutomationRunner } from "./automation-runner.js";
import { can, fail, loadList, ok, type ListDeps } from "./records-shared.js";

type Deps = Pick<ListDeps, "lists" | "audit" | "clock" | "ids" | "rules"> & { automations: IAutomationStore };
export type AutomationInput = Omit<Automation, "id" | "listId"> & { id?: string };

export class ListAutomationsHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, listId: string): Promise<Result<StoredAutomation[], DomainError>> {
    const l = await loadList(this.deps, ctx, listId);
    return l.ok ? this.deps.automations.forList(ctx.tenant.tenantId, listId) : l;
  }
}

/** Makes or changes a "when ... then ..." rule. Designers only; the rule is checked as a whole. */
export class SaveAutomationHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, listId: string, input: AutomationInput): Promise<Result<StoredAutomation, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can make rules"));
    const l = await loadList(this.deps, ctx, listId);
    if (!l.ok) return l;
    const problems = automationProblems(input, new Set(l.value.definition.fields.map((f) => f.key)));
    if (problems.length) return fail(DomainError.validation(problems.join(" ")));
    const a: StoredAutomation = { ...input, id: input.id ?? this.deps.ids.generate(), listId, name: input.name.trim(), tenantId: ctx.tenant.tenantId, createdById: ctx.tenant.userId, createdAt: this.deps.clock.now() };
    const saved = await this.deps.automations.save(a);
    if (!saved.ok) return saved;
    await this.deps.audit.record({ tenantId: a.tenantId, actorId: ctx.tenant.userId, eventType: "list.automation.saved", entityType: "list", entityId: listId, newValue: JSON.stringify({ id: a.id, active: a.active, trigger: a.trigger.kind, actions: a.actions.length }) });
    return ok(a);
  }
}

export class DeleteAutomationHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, listId: string, id: string): Promise<Result<void, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can remove rules"));
    const l = await loadList(this.deps, ctx, listId);
    if (!l.ok) return l;
    const removed = await this.deps.automations.remove(ctx.tenant.tenantId, id);
    if (removed.ok) await this.deps.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "list.automation.removed", entityType: "list", entityId: listId, newValue: JSON.stringify({ id }) });
    return removed;
  }
}

/** What a rule did lately, so its owner can see it work (or not). */
export class AutomationRunsHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, listId: string, id: string): Promise<Result<AutomationRunRow[], DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can see what rules did"));
    const l = await loadList(this.deps, ctx, listId);
    return l.ok ? this.deps.automations.runs(ctx.tenant.tenantId, id, 50) : l;
  }
}

/** The hourly run for date rules, one organisation at a time ("3 days before the due date"). */
export class RunDateAutomationsHandler {
  constructor(private readonly runner: AutomationRunner) {}
  handle(ctx: AuthenticatedContext, today: string): Promise<{ ran: number }> { return this.runner.runDate(ctx, today); }
}
