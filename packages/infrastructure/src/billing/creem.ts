import { createHmac, timingSafeEqual } from "node:crypto";
import type { Result } from "@donordesk/domain";
import { DomainError, isPlanCode, type BillingInterval } from "@donordesk/domain";
import type {
  BillingProvider,
  CreateCheckoutArgs,
  CreateOneOffCheckoutArgs,
  CreditPackSku,
  ProviderBillingEvent,
  ProviderSubscription,
} from "@donordesk/application";

const CREEM_PRODUCT_ENV: Record<"TEAM" | "GROWTH", Record<BillingInterval, string>> = {
  TEAM: {
    MONTH: "CREEM_PRODUCT_TEAM_MONTHLY",
    YEAR: "CREEM_PRODUCT_TEAM_ANNUAL",
  },
  GROWTH: {
    MONTH: "CREEM_PRODUCT_GROWTH_MONTHLY",
    YEAR: "CREEM_PRODUCT_GROWTH_ANNUAL",
  },
};

/** One-off top-up SKUs: env var name + credit grant (pricing lives in Creem itself). */
const CREEM_TOPUP_SKUS: Record<CreditPackSku, { envKey: string; credits: number }> = {
  TOPUP_50: { envKey: "CREEM_PRODUCT_TOPUP_50", credits: 50 },
  TOPUP_100: { envKey: "CREEM_PRODUCT_TOPUP_100", credits: 100 },
  // Growth-only prepaid standing balance (§4 WS-D item 5) — same one-off
  // checkout mechanics as a regular top-up, tagged GROWTH_STANDING_BALANCE by
  // the webhook processor (see STANDING_BALANCE_SKUS in process-billing-webhook.ts).
  STANDING_BALANCE_100: { envKey: "CREEM_PRODUCT_STANDING_BALANCE_100", credits: 100 },
};

export interface CreemBillingProviderOptions {
  apiKey?: string;
  webhookSecret?: string;
  testMode?: boolean;
  products?: Partial<Record<"TEAM" | "GROWTH", Partial<Record<BillingInterval, string>>>>;
  topupProducts?: Partial<Record<CreditPackSku, string>>;
}

const EVENT_TO_STATUS: Record<string, string> = {
  "subscription.active": "ACTIVE",
  "subscription.paid": "ACTIVE",
  "subscription.trialing": "TRIALING",
  "subscription.scheduled_cancel": "ACTIVE",
  "subscription.canceled": "CANCELLED",
  "subscription.expired": "EXPIRED",
  "subscription.paused": "PAUSED",
  "subscription.past_due": "PAST_DUE",
  "subscription.unpaid": "UNPAID",
};

/**
 * Creem (Merchant of Record) adapter. Implements the BillingProvider port;
 * all provider-specific HTTP concerns live here. In test mode the test API
 * host is used. Webhook signatures are verified with HMAC-SHA256 against the
 * exact raw bytes, comparing in constant time.
 */
export class CreemBillingProvider implements BillingProvider {
  private readonly apiKey: string;
  private readonly webhookSecret: string;
  private readonly testMode: boolean;
  private readonly products: Partial<Record<"TEAM" | "GROWTH", Partial<Record<BillingInterval, string>>>>;
  private readonly topupProducts: Partial<Record<CreditPackSku, string>>;

  constructor(options: CreemBillingProviderOptions = {}) {
    this.apiKey = options.apiKey ?? process.env.CREEM_API_KEY ?? "";
    this.webhookSecret = options.webhookSecret ?? process.env.CREEM_WEBHOOK_SECRET ?? "";
    this.testMode = options.testMode ?? process.env.CREEM_TEST_MODE !== "false";
    this.products = options.products ?? {};
    this.topupProducts = options.topupProducts ?? {};
    if (!this.apiKey) throw new Error("CREEM_API_KEY is required for the Creem billing provider");
    if (!this.webhookSecret) throw new Error("CREEM_WEBHOOK_SECRET is required for the Creem billing provider");
  }

  private get baseUrl(): string {
    return this.testMode ? "https://test-api.creem.io" : "https://api.creem.io";
  }

  async createCheckout(input: CreateCheckoutArgs): Promise<Result<{ checkoutId: string; url: string }, DomainError>> {
    const productId = (input.nonprofit && this.resolveNonprofitProduct(input.plan, input.interval)) || this.resolveProduct(input.plan, input.interval);
    if (!productId) {
      return { ok: false, error: DomainError.billingStateInvalid("No product configured for the requested plan/interval.") };
    }
    try {
      const response = await fetch(`${this.baseUrl}/v1/checkouts`, {
        method: "POST",
        headers: { "x-api-key": this.apiKey, "content-type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          request_id: input.requestId,
          success_url: input.successUrl,
          customer: { email: input.customerEmail },
          metadata: { tenant_id: input.tenantId },
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        return { ok: false, error: DomainError.billingProviderUnavailable(`Creem checkout failed (HTTP ${response.status}).`) };
      }
      const data = (await response.json()) as { id?: string; checkout_url?: string };
      if (!data.id || !data.checkout_url) {
        return { ok: false, error: DomainError.billingProviderUnavailable("Creem checkout returned an unexpected payload.") };
      }
      return { ok: true, value: { checkoutId: data.id, url: data.checkout_url } };
    } catch (error) {
      return { ok: false, error: DomainError.billingProviderUnavailable("Creem checkout could not be reached.", { cause: String(error) }) };
    }
  }

  async createOneOffCheckout(input: CreateOneOffCheckoutArgs): Promise<Result<{ checkoutId: string; url: string }, DomainError>> {
    const productId = this.resolveTopupProduct(input.sku);
    if (!productId) {
      return { ok: false, error: DomainError.billingStateInvalid("No product configured for the requested credit pack.") };
    }
    try {
      const response = await fetch(`${this.baseUrl}/v1/checkouts`, {
        method: "POST",
        headers: { "x-api-key": this.apiKey, "content-type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          request_id: input.requestId,
          success_url: input.successUrl,
          customer: { email: input.customerEmail },
          metadata: { tenant_id: input.tenantId, sku: input.sku },
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        return { ok: false, error: DomainError.billingProviderUnavailable(`Creem checkout failed (HTTP ${response.status}).`) };
      }
      const data = (await response.json()) as { id?: string; checkout_url?: string };
      if (!data.id || !data.checkout_url) {
        return { ok: false, error: DomainError.billingProviderUnavailable("Creem checkout returned an unexpected payload.") };
      }
      return { ok: true, value: { checkoutId: data.id, url: data.checkout_url } };
    } catch (error) {
      return { ok: false, error: DomainError.billingProviderUnavailable("Creem checkout could not be reached.", { cause: String(error) }) };
    }
  }

  async createCustomerPortal(input: { providerCustomerId: string }): Promise<Result<{ url: string }, DomainError>> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/customers/billing`, {
        method: "POST",
        headers: { "x-api-key": this.apiKey, "content-type": "application/json" },
        body: JSON.stringify({ customer_id: input.providerCustomerId }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        return { ok: false, error: DomainError.billingProviderUnavailable(`Creem portal failed (HTTP ${response.status}).`) };
      }
      const data = (await response.json()) as { customer_portal_link?: string };
      if (!data.customer_portal_link) {
        return { ok: false, error: DomainError.billingProviderUnavailable("Creem portal returned an unexpected payload.") };
      }
      return { ok: true, value: { url: data.customer_portal_link } };
    } catch (error) {
      return { ok: false, error: DomainError.billingProviderUnavailable("Creem portal could not be reached.", { cause: String(error) }) };
    }
  }

  async getSubscription(providerSubscriptionId: string): Promise<Result<ProviderSubscription, DomainError>> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/subscriptions/${providerSubscriptionId}`, {
        headers: { "x-api-key": this.apiKey },
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        return { ok: false, error: DomainError.billingProviderUnavailable(`Creem subscription lookup failed (HTTP ${response.status}).`) };
      }
      const data = (await response.json()) as Record<string, unknown>;
      const mapped = mapSubscriptionObject(data, (productId) => this.recoverPlan(productId));
      if (!mapped) {
        return { ok: false, error: DomainError.billingProviderUnavailable("Creem subscription returned an unexpected payload.") };
      }
      return { ok: true, value: mapped };
    } catch (error) {
      return { ok: false, error: DomainError.billingProviderUnavailable("Creem subscription could not be reached.", { cause: String(error) }) };
    }
  }

  standardProductFor(nonprofitProductId: string): string | undefined {
    if (!nonprofitProductId) return undefined;
    for (const plan of ["TEAM", "GROWTH"] as const) {
      for (const interval of ["MONTH", "YEAR"] as const) {
        if (this.resolveNonprofitProduct(plan, interval) === nonprofitProductId) return this.resolveProduct(plan, interval);
      }
    }
    return undefined;
  }

  async changeSubscriptionProduct(providerSubscriptionId: string, productId: string): Promise<Result<void, DomainError>> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/subscriptions/${encodeURIComponent(providerSubscriptionId)}/upgrade`, {
        method: "POST",
        headers: { "x-api-key": this.apiKey, "content-type": "application/json" },
        body: JSON.stringify({ product_id: productId, update_behavior: "proration-none" }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        return { ok: false, error: DomainError.billingProviderUnavailable(`Creem subscription change failed (HTTP ${response.status}).`) };
      }
      return { ok: true, value: undefined };
    } catch (error) {
      return { ok: false, error: DomainError.billingProviderUnavailable("Creem subscription change could not be reached.", { cause: String(error) }) };
    }
  }

  verifyAndParseWebhook(rawBody: Buffer, signature: string): Result<ProviderBillingEvent, DomainError> {
    const expected = createHmac("sha256", this.webhookSecret).update(rawBody).digest("hex");
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(signature ?? "", "utf8");
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return { ok: false, error: DomainError.forbidden("Invalid webhook signature.") };
    }
    try {
      const payload = JSON.parse(rawBody.toString("utf8")) as Record<string, unknown>;
      const id = String(payload.id ?? "");
      const eventType = String(payload.eventType ?? "");
      if (!id || !eventType) {
        return { ok: false, error: DomainError.validation("Webhook payload missing id or eventType.") };
      }
      const createdRaw = payload.created_at;
      const createdAt = typeof createdRaw === "number" ? new Date(createdRaw) : typeof createdRaw === "string" ? new Date(createdRaw) : undefined;
      const object = (payload.object ?? {}) as Record<string, unknown>;
      const subscription = mapSubscriptionObject(object, (productId) => this.recoverPlan(productId));
      const metadata = extractMetadata(object);
      const productId = String(((object.product ?? {}) as Record<string, unknown>).id ?? object.product_id ?? "");
      const topupSku = this.resolveTopupSku(productId);
      // Best-effort order-id extraction: a checkout/order response carries its
      // own `id`; a refund/dispute payload references the original order
      // through one of these fields depending on the Creem resource shape.
      // Verify field names against real Creem refund/dispute payloads before
      // enabling production top-up refunds (see Phase22 WS-D/WS-J).
      const orderId = firstNonEmptyString(object.order_id, object.checkout_id, object.id);

      return {
        ok: true,
        value: {
          eventId: id,
          eventType,
          providerCreatedAt: createdAt,
          subscription: subscription ?? undefined,
          customerId: extractCustomerId(object),
          metadata: metadata ?? undefined,
          orderId,
          oneOffPurchase: topupSku ? { sku: topupSku, credits: CREEM_TOPUP_SKUS[topupSku].credits } : undefined,
        },
      };
    } catch (error) {
      return { ok: false, error: DomainError.validation("Webhook payload is not valid JSON.") };
    }
  }

  private resolveProduct(plan: "TEAM" | "GROWTH", interval: BillingInterval): string | undefined {
    const configured = this.products[plan]?.[interval];
    if (configured) return configured;
    const envKey = CREEM_PRODUCT_ENV[plan][interval];
    return process.env[envKey];
  }

  /** 40%-off verified-nonprofit product, e.g. CREEM_PRODUCT_TEAM_MONTHLY_NONPROFIT. Falls back to the standard product when unconfigured. */
  private resolveNonprofitProduct(plan: "TEAM" | "GROWTH", interval: BillingInterval): string | undefined {
    return process.env[`${CREEM_PRODUCT_ENV[plan][interval]}_NONPROFIT`];
  }

  private resolveTopupProduct(sku: CreditPackSku): string | undefined {
    return this.topupProducts[sku] ?? process.env[CREEM_TOPUP_SKUS[sku].envKey];
  }

  /**
   * Recover the plan from a provider product id. Creem generates opaque
   * `prod_...` ids, so the substring heuristic alone cannot be trusted:
   * first match against every product id this deployment can actually
   * create a checkout for (constructor config, standard env vars and the
   * `_NONPROFIT` variants), then fall back to the id substring. Unknown
   * products fall back to STARTER-safe handling by returning the raw id
   * (rejected by isPlanCode in the caller).
   */
  private recoverPlan(productId: string): string {
    for (const plan of ["TEAM", "GROWTH"] as const) {
      for (const interval of ["MONTH", "YEAR"] as const) {
        const candidates = [
          this.products[plan]?.[interval],
          process.env[CREEM_PRODUCT_ENV[plan][interval]],
          process.env[`${CREEM_PRODUCT_ENV[plan][interval]}_NONPROFIT`],
        ];
        if (candidates.includes(productId)) return plan;
      }
    }
    if (productId.includes("team")) return "TEAM";
    if (productId.includes("growth")) return "GROWTH";
    return productId;
  }

  private resolveTopupSku(productId: string): CreditPackSku | undefined {
    if (!productId) return undefined;
    return (Object.keys(CREEM_TOPUP_SKUS) as CreditPackSku[]).find((sku) => this.resolveTopupProduct(sku) === productId);
  }
}

function firstNonEmptyString(...values: unknown[]): string | undefined {
  for (const v of values) {
    if (typeof v === "string" && v.length > 0) return v;
  }
  return undefined;
}

function extractCustomerId(object: Record<string, unknown>): string | undefined {
  const customer = object.customer;
  if (customer && typeof customer === "object" && typeof (customer as { id?: unknown }).id === "string") {
    return (customer as { id: string }).id;
  }
  if (typeof object.customer === "string") return object.customer;
  return undefined;
}

function extractMetadata(object: Record<string, unknown>): Record<string, unknown> | undefined {
  const metadata = object.metadata;
  if (metadata && typeof metadata === "object") {
    const entries = Object.entries(metadata).filter(([, v]) => typeof v === "string" || typeof v === "number" || typeof v === "boolean");
    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
  }
  return undefined;
}

function mapSubscriptionObject(obj: Record<string, unknown>, recoverPlan: (productId: string) => string): ProviderSubscription | undefined {
  const id = obj.id;
  const product = (obj.product ?? {}) as Record<string, unknown>;
  const statusRaw = String(obj.status ?? "");
  const planCode = recoverPlan(String(product.id ?? ""));
  if (typeof id !== "string" || !isPlanCode(planCode)) return undefined;

  return {
    providerSubscriptionId: id,
    providerCustomerId: extractCustomerId(obj),
    providerProductId: String(product.id ?? ""),
    planCode,
    status: mapStatus(statusRaw),
    currency: String(product.currency ?? "USD"),
    unitAmountMinor: typeof product.price === "number" ? product.price : 0,
    billingInterval: (String(product.billing_period ?? "")).includes("year") ? "YEAR" : "MONTH",
    currentPeriodStart: toDate(obj.current_period_start_date),
    currentPeriodEnd: toDate(obj.current_period_end_date),
    trialStart: toDate(obj.trial_start),
    trialEnd: toDate(obj.trial_end),
    cancelAtPeriodEnd: statusRaw === "scheduled_cancel",
    graceEndsAt: undefined,
    providerUpdatedAt: toDate(obj.updated_at),
  };
}

function mapStatus(raw: string): import("@donordesk/domain").BillingSubscriptionStatus {
  switch (raw) {
    case "active":
    case "paid":
      return "ACTIVE";
    case "trialing":
      return "TRIALING";
    case "past_due":
      return "PAST_DUE";
    case "unpaid":
      return "UNPAID";
    case "scheduled_cancel":
      return "ACTIVE";
    case "canceled":
      return "CANCELLED";
    case "expired":
      return "EXPIRED";
    case "paused":
      return "PAUSED";
    default:
      return "ACTIVE";
  }
}

function toDate(value: unknown): Date | undefined {
  if (typeof value === "number") return new Date(value);
  if (typeof value === "string" && !Number.isNaN(Date.parse(value))) return new Date(value);
  return undefined;
}

export { EVENT_TO_STATUS };
