import type { TenantId } from "@donordesk/domain";
import type { IAuditLogger } from "../ports/core.js";
import type { FormAutomationRunner } from "../use-cases/collection/form-automation-runner.js";

type AuditInput = Parameters<IAuditLogger["record"]>[0];

/**
 * The same audit logger, plus the form's "when … then tell someone" rules after the event is written (Phase 74.3d). A record sent or
 * reviewed is audited at every place that does it, so running the rules from here means no path can forget. The runner never throws,
 * and nothing runs if the audit write itself failed.
 */
export function withFormAutomations<T extends IAuditLogger>(audit: T, runner: Pick<FormAutomationRunner, "onAuditEvent">): T {
  return new Proxy(audit, {
    get(target, prop, receiver) {
      if (prop !== "record") return Reflect.get(target, prop, receiver);
      return async (input: AuditInput): Promise<void> => {
        await target.record(input);
        if (input.entityType === "collection_record" && input.entityId) await runner.onAuditEvent(input.tenantId as TenantId, input.eventType, input.entityId);
      };
    },
  });
}
