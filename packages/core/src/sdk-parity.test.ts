// Guards core against drifting from the `dodopayments` SDK it depends on.
// Most checks are compile-time (they run under `npm run check-types`); the
// runtime ones read the installed SDK so a dependency bump that adds an event
// fails `npm test` too.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import type DodoPayments from "dodopayments";
import { describe, expect, it } from "vitest";
import type { z } from "zod/v3";

import type {
  CheckoutSessionCustomization,
  CheckoutSessionFeatureFlags,
  CheckoutSessionPayload,
  CheckoutSessionProductCartItem,
  PaymentMethodType,
} from "./checkout/checkout";
import {
  KNOWN_WEBHOOK_EVENT_TYPES,
  WEBHOOK_EVENT_HANDLER_NAMES,
  type AbandonedCheckoutSchema,
  type CheckoutSessionBlockedSchema,
  type CheckoutSessionSchema,
  type CreditAutoTopUpSchema,
  type CreditBalanceLowSchema,
  type CreditLedgerEntrySchema,
  type CustomerSchema,
  type DiscountSchema,
  type DisputeSchema,
  type DunningAttemptSchema,
  type EntitlementGrantSchema,
  type InvoiceSchema,
  type KnownWebhookEventType,
  type LicenseKeySchema,
  type PaymentSchema,
  type PayoutSchema,
  type ProductSchema,
  type RefundSchema,
  type SubscriptionSchema,
  type WebhookEventHandlers,
} from "./schemas/webhook";

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
type Expect<T extends true> = T;

// --- Webhook events -------------------------------------------------------

type SdkEventType = DodoPayments.WebhookEventType;

// Core models exactly the SDK's event types: no more, no fewer.
export type EventTypesMatchSdk = Expect<
  Equal<KnownWebhookEventType, SdkEventType>
>;

// Every handler key belongs to an event, and every event has a handler.
export type HandlerNamesCoverEvents = Expect<
  Equal<
    (typeof WEBHOOK_EVENT_HANDLER_NAMES)[KnownWebhookEventType],
    keyof WebhookEventHandlers
  >
>;

// Every entity the SDK can deliver as `data` parses with core's schema.
type Sdk = DodoPayments.WebhookPayload;
// SDK interfaces have no index signature, so map them onto plain object
// types before comparing with the `.passthrough()` schema inputs.
type Plain<T> = T extends readonly (infer U)[]
  ? Plain<U>[]
  : T extends object
    ? { [K in keyof T]: Plain<T[K]> }
    : T;
type ParsesAs<TSdk, TSchema extends z.ZodTypeAny> = [Plain<TSdk>] extends [
  z.input<TSchema>,
]
  ? true
  : false;
export type EntitiesParse = Expect<
  Equal<
    [
      ParsesAs<DodoPayments.WebhookPayload.Payment, typeof PaymentSchema>,
      ParsesAs<
        DodoPayments.WebhookPayload.Subscription,
        typeof SubscriptionSchema
      >,
      ParsesAs<DodoPayments.WebhookPayload.Refund, typeof RefundSchema>,
      ParsesAs<DodoPayments.WebhookPayload.Dispute, typeof DisputeSchema>,
      ParsesAs<DodoPayments.WebhookPayload.LicenseKey, typeof LicenseKeySchema>,
      ParsesAs<DodoPayments.WebhookPayload.Payout, typeof PayoutSchema>,
      ParsesAs<
        DodoPayments.WebhookPayload.CreditLedgerEntry,
        typeof CreditLedgerEntrySchema
      >,
      ParsesAs<
        DodoPayments.WebhookPayload.CreditBalanceLow,
        typeof CreditBalanceLowSchema
      >,
      ParsesAs<
        DodoPayments.WebhookPayload.CreditAutoTopUp,
        typeof CreditAutoTopUpSchema
      >,
      ParsesAs<
        DodoPayments.WebhookPayload.CheckoutSessionBlocked,
        typeof CheckoutSessionBlockedSchema
      >,
      ParsesAs<
        DodoPayments.WebhookPayload.CheckoutSession,
        typeof CheckoutSessionSchema
      >,
      ParsesAs<DodoPayments.WebhookPayload.Customer, typeof CustomerSchema>,
      ParsesAs<DodoPayments.WebhookPayload.Product, typeof ProductSchema>,
      ParsesAs<DodoPayments.WebhookPayload.Discount, typeof DiscountSchema>,
      ParsesAs<
        DodoPayments.WebhookPayload.AbandonedCheckout,
        typeof AbandonedCheckoutSchema
      >,
      ParsesAs<
        DodoPayments.WebhookPayload.DunningAttempt,
        typeof DunningAttemptSchema
      >,
      ParsesAs<
        DodoPayments.WebhookPayload.EntitlementGrant,
        typeof EntitlementGrantSchema
      >,
      ParsesAs<DodoPayments.WebhookPayload.Invoice, typeof InvoiceSchema>,
    ],
    [
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
    ]
  >
>;

// Every `data` variant the SDK knows has a core schema above.
export type EveryEntityCovered = Expect<
  Equal<
    Sdk["data"]["payload_type"],
    | "Payment"
    | "Subscription"
    | "Refund"
    | "Dispute"
    | "LicenseKey"
    | "Payout"
    | "CreditLedgerEntry"
    | "CreditAutoTopUp"
    | "CheckoutSessionBlocked"
    | "CheckoutSession"
    | "Customer"
    | "Product"
    | "Discount"
    | "CreditBalanceLow"
    | "AbandonedCheckout"
    | "DunningAttempt"
    | "EntitlementGrant"
    | "Invoice"
  >
>;

// --- Checkout session request -----------------------------------------------

type SdkCheckoutParams = DodoPayments.CheckoutSessionCreateParams;
type MissingKeys<TSdk, TCore> = Exclude<keyof TSdk, keyof TCore>;

// Core models every request field the SDK accepts.
export type CheckoutFieldsCovered = Expect<
  Equal<MissingKeys<SdkCheckoutParams, CheckoutSessionPayload>, never>
>;
export type FeatureFlagsCovered = Expect<
  Equal<
    MissingKeys<
      NonNullable<SdkCheckoutParams["feature_flags"]>,
      NonNullable<CheckoutSessionFeatureFlags>
    >,
    never
  >
>;
export type CustomizationCovered = Expect<
  Equal<
    MissingKeys<
      NonNullable<SdkCheckoutParams["customization"]>,
      NonNullable<CheckoutSessionCustomization>
    >,
    never
  >
>;
type SdkAddon = NonNullable<DodoPayments.ProductItemReq["addons"]>[number];
type CoreAddon = NonNullable<CheckoutSessionProductCartItem["addons"]>[number];
export type CartAddonsCovered = Expect<
  Equal<MissingKeys<SdkAddon, CoreAddon>, never>
>;

// The payment method enum is the SDK's plus the deprecated `sunbit`.
export type PaymentMethodsMatchSdk = Expect<
  Equal<Exclude<PaymentMethodType, "sunbit">, DodoPayments.PaymentMethodTypes>
>;

// --- Runtime ----------------------------------------------------------------

const require = createRequire(import.meta.url);

/** Reads `WebhookEventType` out of the installed SDK's type declarations. */
const installedSdkEventTypes = (): string[] => {
  const sdkRoot = dirname(require.resolve("dodopayments"));
  const declarations = readFileSync(
    join(sdkRoot, "resources", "webhook-events.d.ts"),
    "utf8",
  );
  const union = /export type WebhookEventType = ([^;]+);/.exec(declarations);
  if (!union?.[1]) {
    throw new Error("WebhookEventType not found in the dodopayments SDK");
  }
  return Array.from(union[1].matchAll(/'([^']+)'/g), (match) => match[1] ?? "");
};

describe("SDK parity", () => {
  it("KNOWN_WEBHOOK_EVENT_TYPES equals the installed SDK's WebhookEventType", () => {
    expect([...KNOWN_WEBHOOK_EVENT_TYPES].sort()).toEqual(
      installedSdkEventTypes().sort(),
    );
  });

  it("KNOWN_WEBHOOK_EVENT_TYPES has no duplicates", () => {
    expect(new Set(KNOWN_WEBHOOK_EVENT_TYPES).size).toBe(
      KNOWN_WEBHOOK_EVENT_TYPES.length,
    );
  });

  it("every known event maps to a distinct handler", () => {
    const handlers = Object.values(WEBHOOK_EVENT_HANDLER_NAMES);
    expect(Object.keys(WEBHOOK_EVENT_HANDLER_NAMES).sort()).toEqual(
      [...KNOWN_WEBHOOK_EVENT_TYPES].sort(),
    );
    expect(new Set(handlers).size).toBe(handlers.length);
  });
});
