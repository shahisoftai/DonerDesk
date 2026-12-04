import { DomainError, PLAN_CATALOG, nonprofitNoticeText, nonprofitStepUp, ok, type PlainDate, type Result, type TenantId } from "@donordesk/domain";
import type { BillingProvider, IBillingSubscriptionRepository } from "../../ports/billing.js";
import type { IAuditLogger, IClock } from "../../ports/core.js";
import type { IPersonNotifier, IReminderLedger, ITrialStatus } from "../../ports/reminders.js";
import type { BillingSubscriptionSynchronizer } from "../../services/billing-subscription-synchronizer.js";

export interface RunNonprofitStepUpResult {
  noticesSent: number;
  switched: boolean;
}

const SUBJECT = "nonprofit-price";

/**
 * The verified-nonprofit welcome price lasts a year (`nonprofitStepUp`). Called every hour for each organisation by the reminders
 * timer: it tells the administrators 30 days ahead, once, and just before the first renewal on or after the anniversary moves the
 * subscription to the standard product (same plan and interval) with no proration, so that renewal is charged at the standard
 * price. Idempotent: once switched the subscription is no longer on a nonprofit product, and the notice is remembered in the
 * ledger. Organisations in `exempt` keep the welcome price. A provider failure is audited and returned, so the timer shows it
 * and the next hourly run tries again.
 */
export class RunNonprofitStepUpHandler {
  constructor(
    private readonly billing: BillingProvider, private readonly subscriptions: IBillingSubscriptionRepository,
    private readonly synchronizer: BillingSubscriptionSynchronizer, private readonly ledger: IReminderLedger,
    private readonly admins: Pick<ITrialStatus, "administrators">, private readonly notifier: IPersonNotifier,
    private readonly audit: IAuditLogger, private readonly clock: IClock,
    private readonly exempt: ReadonlySet<string> = new Set(),
  ) {}

  async handle(tenantId: TenantId): Promise<Result<RunNonprofitStepUpResult, DomainError>> {
    const none = ok({ noticesSent: 0, switched: false });
    if (this.exempt.has(tenantId.toString())) return none;
    const found = await this.subscriptions.findAccessGrantingByTenant(tenantId.toString());
    if (!found.ok) return found;
    const sub = found.value;
    if (!sub) return none;
    const standardProductId = this.billing.standardProductFor(sub.providerProductId);
    if (!standardProductId) return none;

    const now = this.clock.now();
    const today = now.toISOString().slice(0, 10) as PlainDate;
    const admins = await this.admins.administrators(tenantId);
    if (!admins.ok) return admins;
    // The notice is one fact for the organisation; it counts as sent when every administrator has been told.
    let noticeSent = admins.value.length > 0;
    for (const adminId of admins.value) {
      const was = await this.ledger.wasSent(tenantId, adminId, SUBJECT, "NOTICE_30D");
      if (!was.ok) return was;
      if (!was.value) noticeSent = false;
    }

    const step = nonprofitStepUp({ startedAt: sub.createdAt, now, onNonprofitProduct: true, status: sub.status, cancelAtPeriodEnd: sub.cancelAtPeriodEnd, noticeSent });
    if (step.action === "NONE") return none;

    if (step.action === "NOTICE") {
      const catalog = PLAN_CATALOG[sub.planCode];
      const toUsd = sub.billingInterval === "YEAR" ? catalog.annualPriceUsd : catalog.monthlyPriceUsd;
      if (toUsd === null || toUsd === undefined) return none;
      const text = nonprofitNoticeText({ plan: catalog.name, interval: sub.billingInterval, effectiveOn: step.effectiveOn, fromMinor: sub.unitAmountMinor, toMinor: toUsd * 100, currency: sub.currency });
      let sent = 0;
      for (const adminId of admins.value) {
        const was = await this.ledger.wasSent(tenantId, adminId, SUBJECT, "NOTICE_30D");
        if (!was.ok) return was;
        if (was.value) continue;
        // Record first: a failed send must not become a second send next hour.
        const recorded = await this.ledger.record({ tenantId, recipientId: adminId, subjectKey: SUBJECT, ruleKey: "NOTICE_30D", sentOn: today });
        if (!recorded.ok) return recorded;
        await this.notifier.send({ tenantId, recipientId: adminId, type: "DEADLINE_REMINDER", title: text.title, message: text.message, urgent: true });
        sent += 1;
      }
      if (sent > 0) {
        await this.audit.record({ tenantId, actorId: "system", eventType: "billing.nonprofit_step_up.notice", entityType: "billing_subscription", entityId: sub.id, newValue: JSON.stringify({ effectiveOn: step.effectiveOn.toISOString(), recipients: sent }) });
      }
      return ok({ noticesSent: sent, switched: false });
    }

    const changed = await this.billing.changeSubscriptionProduct(sub.providerSubscriptionId, standardProductId);
    if (!changed.ok) {
      await this.audit.record({ tenantId, actorId: "system", eventType: "billing.nonprofit_step_up.failed", entityType: "billing_subscription", entityId: sub.id, newValue: JSON.stringify({ reason: changed.error.message }) });
      return changed;
    }
    await this.audit.record({
      tenantId, actorId: "system", eventType: "billing.nonprofit_step_up.switched", entityType: "billing_subscription", entityId: sub.id,
      oldValue: JSON.stringify({ productId: sub.providerProductId, unitAmountMinor: sub.unitAmountMinor }),
      newValue: JSON.stringify({ productId: standardProductId, effectiveOn: step.effectiveOn.toISOString() }),
    });
    // Bring our copy (product, price) in line now; if this read fails the daily reconciliation does it.
    const refreshed = await this.billing.getSubscription(sub.providerSubscriptionId);
    if (refreshed.ok) await this.synchronizer.sync(refreshed.value, "nonprofit.step-up", sub.tenantId);
    return ok({ noticesSent: 0, switched: true });
  }
}
