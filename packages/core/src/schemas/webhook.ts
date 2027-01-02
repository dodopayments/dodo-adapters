import { z } from "zod/v3";
import {
  AbandonedCheckoutSchema,
  CheckoutSessionBlockedSchema,
  CheckoutSessionSchema,
  CreditAutoTopUpSchema,
  CreditBalanceLowSchema,
  CreditLedgerEntrySchema,
  CustomerSchema,
  DiscountSchema,
  DisputeSchema,
  DunningAttemptSchema,
  EntitlementGrantSchema,
  InvoiceSchema,
  LicenseKeySchema,
  PaymentSchema,
  PayoutSchema,
  ProductSchema,
  RefundSchema,
  SubscriptionSchema,
} from "./entities";

export * from "./entities";

/** The schema of one webhook event envelope carrying `TData`. */
export type WebhookEventSchema<
  TType extends string,
  TData extends z.ZodTypeAny,
> = z.ZodObject<
  {
    business_id: z.ZodString;
    type: z.ZodLiteral<TType>;
    timestamp: z.ZodEffects<z.ZodString, Date, string>;
    data: TData;
  },
  "passthrough"
>;

/**
 * Builds the envelope schema of one webhook event: `business_id`, the literal
 * `type`, the delivery `timestamp` (parsed into a Date) and the typed `data`.
 * Unknown envelope keys are kept.
 *
 * Each event constant below is annotated with `WebhookEventSchema<...,
 * typeof EntitySchema>` so the published declarations reference the entity
 * schemas instead of inlining them once per event.
 */
const webhookEvent = <TType extends string, TData extends z.ZodTypeAny>(
  type: TType,
  data: TData,
): WebhookEventSchema<TType, TData> =>
  z
    .object({
      business_id: z.string(),
      type: z.literal(type),
      timestamp: z.string().transform((d) => new Date(d)),
      data,
    })
    .passthrough();

export const PaymentSucceededPayloadSchema: WebhookEventSchema<
  "payment.succeeded",
  typeof PaymentSchema
> = webhookEvent("payment.succeeded", PaymentSchema);

export const PaymentFailedPayloadSchema: WebhookEventSchema<
  "payment.failed",
  typeof PaymentSchema
> = webhookEvent("payment.failed", PaymentSchema);

export const PaymentProcessingPayloadSchema: WebhookEventSchema<
  "payment.processing",
  typeof PaymentSchema
> = webhookEvent("payment.processing", PaymentSchema);

export const PaymentCancelledPayloadSchema: WebhookEventSchema<
  "payment.cancelled",
  typeof PaymentSchema
> = webhookEvent("payment.cancelled", PaymentSchema);

export const RefundSucceededPayloadSchema: WebhookEventSchema<
  "refund.succeeded",
  typeof RefundSchema
> = webhookEvent("refund.succeeded", RefundSchema);

export const RefundFailedPayloadSchema: WebhookEventSchema<
  "refund.failed",
  typeof RefundSchema
> = webhookEvent("refund.failed", RefundSchema);

export const DisputeOpenedPayloadSchema: WebhookEventSchema<
  "dispute.opened",
  typeof DisputeSchema
> = webhookEvent("dispute.opened", DisputeSchema);

export const DisputeExpiredPayloadSchema: WebhookEventSchema<
  "dispute.expired",
  typeof DisputeSchema
> = webhookEvent("dispute.expired", DisputeSchema);

export const DisputeAcceptedPayloadSchema: WebhookEventSchema<
  "dispute.accepted",
  typeof DisputeSchema
> = webhookEvent("dispute.accepted", DisputeSchema);

export const DisputeCancelledPayloadSchema: WebhookEventSchema<
  "dispute.cancelled",
  typeof DisputeSchema
> = webhookEvent("dispute.cancelled", DisputeSchema);

export const DisputeChallengedPayloadSchema: WebhookEventSchema<
  "dispute.challenged",
  typeof DisputeSchema
> = webhookEvent("dispute.challenged", DisputeSchema);

export const DisputeWonPayloadSchema: WebhookEventSchema<
  "dispute.won",
  typeof DisputeSchema
> = webhookEvent("dispute.won", DisputeSchema);

export const DisputeLostPayloadSchema: WebhookEventSchema<
  "dispute.lost",
  typeof DisputeSchema
> = webhookEvent("dispute.lost", DisputeSchema);

export const SubscriptionActivePayloadSchema: WebhookEventSchema<
  "subscription.active",
  typeof SubscriptionSchema
> = webhookEvent("subscription.active", SubscriptionSchema);

export const SubscriptionOnHoldPayloadSchema: WebhookEventSchema<
  "subscription.on_hold",
  typeof SubscriptionSchema
> = webhookEvent("subscription.on_hold", SubscriptionSchema);

export const SubscriptionRenewedPayloadSchema: WebhookEventSchema<
  "subscription.renewed",
  typeof SubscriptionSchema
> = webhookEvent("subscription.renewed", SubscriptionSchema);

export const SubscriptionPlanChangedPayloadSchema: WebhookEventSchema<
  "subscription.plan_changed",
  typeof SubscriptionSchema
> = webhookEvent("subscription.plan_changed", SubscriptionSchema);

export const SubscriptionCancelledPayloadSchema: WebhookEventSchema<
  "subscription.cancelled",
  typeof SubscriptionSchema
> = webhookEvent("subscription.cancelled", SubscriptionSchema);

export const SubscriptionFailedPayloadSchema: WebhookEventSchema<
  "subscription.failed",
  typeof SubscriptionSchema
> = webhookEvent("subscription.failed", SubscriptionSchema);

export const SubscriptionExpiredPayloadSchema: WebhookEventSchema<
  "subscription.expired",
  typeof SubscriptionSchema
> = webhookEvent("subscription.expired", SubscriptionSchema);

export const SubscriptionUpdatedPayloadSchema: WebhookEventSchema<
  "subscription.updated",
  typeof SubscriptionSchema
> = webhookEvent("subscription.updated", SubscriptionSchema);

export const SubscriptionPausedPayloadSchema: WebhookEventSchema<
  "subscription.paused",
  typeof SubscriptionSchema
> = webhookEvent("subscription.paused", SubscriptionSchema);

export const SubscriptionUnpausedPayloadSchema: WebhookEventSchema<
  "subscription.unpaused",
  typeof SubscriptionSchema
> = webhookEvent("subscription.unpaused", SubscriptionSchema);

export const SubscriptionUpdatePaymentMethodPayloadSchema: WebhookEventSchema<
  "subscription.update_payment_method",
  typeof SubscriptionSchema
> = webhookEvent("subscription.update_payment_method", SubscriptionSchema);

export const SubscriptionPastDuePayloadSchema: WebhookEventSchema<
  "subscription.past_due",
  typeof SubscriptionSchema
> = webhookEvent("subscription.past_due", SubscriptionSchema);

export const SubscriptionPaymentMethodInactivePayloadSchema: WebhookEventSchema<
  "subscription.payment_method_inactive",
  typeof SubscriptionSchema
> = webhookEvent("subscription.payment_method_inactive", SubscriptionSchema);

export const SubscriptionUpcomingResumePayloadSchema: WebhookEventSchema<
  "subscription.upcoming_resume",
  typeof SubscriptionSchema
> = webhookEvent("subscription.upcoming_resume", SubscriptionSchema);

export const SubscriptionReactivatedPayloadSchema: WebhookEventSchema<
  "subscription.reactivated",
  typeof SubscriptionSchema
> = webhookEvent("subscription.reactivated", SubscriptionSchema);

export const InvoiceFinalizedPayloadSchema: WebhookEventSchema<
  "invoice.finalized",
  typeof InvoiceSchema
> = webhookEvent("invoice.finalized", InvoiceSchema);

export const InvoiceSentPayloadSchema: WebhookEventSchema<
  "invoice.sent",
  typeof InvoiceSchema
> = webhookEvent("invoice.sent", InvoiceSchema);

export const InvoicePaidPayloadSchema: WebhookEventSchema<
  "invoice.paid",
  typeof InvoiceSchema
> = webhookEvent("invoice.paid", InvoiceSchema);

export const InvoicePaymentFailedPayloadSchema: WebhookEventSchema<
  "invoice.payment_failed",
  typeof InvoiceSchema
> = webhookEvent("invoice.payment_failed", InvoiceSchema);

export const InvoicePastDuePayloadSchema: WebhookEventSchema<
  "invoice.past_due",
  typeof InvoiceSchema
> = webhookEvent("invoice.past_due", InvoiceSchema);

export const InvoiceReopenedPayloadSchema: WebhookEventSchema<
  "invoice.reopened",
  typeof InvoiceSchema
> = webhookEvent("invoice.reopened", InvoiceSchema);

export const InvoiceVoidedPayloadSchema: WebhookEventSchema<
  "invoice.voided",
  typeof InvoiceSchema
> = webhookEvent("invoice.voided", InvoiceSchema);

export const InvoiceMarkedUncollectablePayloadSchema: WebhookEventSchema<
  "invoice.marked_uncollectable",
  typeof InvoiceSchema
> = webhookEvent("invoice.marked_uncollectable", InvoiceSchema);

export const LicenseKeyCreatedPayloadSchema: WebhookEventSchema<
  "license_key.created",
  typeof LicenseKeySchema
> = webhookEvent("license_key.created", LicenseKeySchema);

export const AbandonedCheckoutDetectedPayloadSchema: WebhookEventSchema<
  "abandoned_checkout.detected",
  typeof AbandonedCheckoutSchema
> = webhookEvent("abandoned_checkout.detected", AbandonedCheckoutSchema);

export const AbandonedCheckoutRecoveredPayloadSchema: WebhookEventSchema<
  "abandoned_checkout.recovered",
  typeof AbandonedCheckoutSchema
> = webhookEvent("abandoned_checkout.recovered", AbandonedCheckoutSchema);

export const DunningStartedPayloadSchema: WebhookEventSchema<
  "dunning.started",
  typeof DunningAttemptSchema
> = webhookEvent("dunning.started", DunningAttemptSchema);

export const DunningRecoveredPayloadSchema: WebhookEventSchema<
  "dunning.recovered",
  typeof DunningAttemptSchema
> = webhookEvent("dunning.recovered", DunningAttemptSchema);

export const CreditAddedPayloadSchema: WebhookEventSchema<
  "credit.added",
  typeof CreditLedgerEntrySchema
> = webhookEvent("credit.added", CreditLedgerEntrySchema);

export const CreditDeductedPayloadSchema: WebhookEventSchema<
  "credit.deducted",
  typeof CreditLedgerEntrySchema
> = webhookEvent("credit.deducted", CreditLedgerEntrySchema);

export const CreditExpiredPayloadSchema: WebhookEventSchema<
  "credit.expired",
  typeof CreditLedgerEntrySchema
> = webhookEvent("credit.expired", CreditLedgerEntrySchema);

export const CreditRolledOverPayloadSchema: WebhookEventSchema<
  "credit.rolled_over",
  typeof CreditLedgerEntrySchema
> = webhookEvent("credit.rolled_over", CreditLedgerEntrySchema);

export const CreditRolloverForfeitedPayloadSchema: WebhookEventSchema<
  "credit.rollover_forfeited",
  typeof CreditLedgerEntrySchema
> = webhookEvent("credit.rollover_forfeited", CreditLedgerEntrySchema);

export const CreditOverageChargedPayloadSchema: WebhookEventSchema<
  "credit.overage_charged",
  typeof CreditLedgerEntrySchema
> = webhookEvent("credit.overage_charged", CreditLedgerEntrySchema);

export const CreditOverageResetPayloadSchema: WebhookEventSchema<
  "credit.overage_reset",
  typeof CreditLedgerEntrySchema
> = webhookEvent("credit.overage_reset", CreditLedgerEntrySchema);

export const CreditManualAdjustmentPayloadSchema: WebhookEventSchema<
  "credit.manual_adjustment",
  typeof CreditLedgerEntrySchema
> = webhookEvent("credit.manual_adjustment", CreditLedgerEntrySchema);

export const CreditBalanceLowPayloadSchema: WebhookEventSchema<
  "credit.balance_low",
  typeof CreditBalanceLowSchema
> = webhookEvent("credit.balance_low", CreditBalanceLowSchema);

export const CreditAutoTopUpSucceededPayloadSchema: WebhookEventSchema<
  "credit.auto_top_up.succeeded",
  typeof CreditAutoTopUpSchema
> = webhookEvent("credit.auto_top_up.succeeded", CreditAutoTopUpSchema);

export const CreditAutoTopUpFailedPayloadSchema: WebhookEventSchema<
  "credit.auto_top_up.failed",
  typeof CreditAutoTopUpSchema
> = webhookEvent("credit.auto_top_up.failed", CreditAutoTopUpSchema);

export const CheckoutSessionBlockedPayloadSchema: WebhookEventSchema<
  "checkout_session.blocked",
  typeof CheckoutSessionBlockedSchema
> = webhookEvent("checkout_session.blocked", CheckoutSessionBlockedSchema);

export const CheckoutSessionCreatedPayloadSchema: WebhookEventSchema<
  "checkout_session.created",
  typeof CheckoutSessionSchema
> = webhookEvent("checkout_session.created", CheckoutSessionSchema);

export const CheckoutSessionUpdatedPayloadSchema: WebhookEventSchema<
  "checkout_session.updated",
  typeof CheckoutSessionSchema
> = webhookEvent("checkout_session.updated", CheckoutSessionSchema);

export const CheckoutSessionExpiredPayloadSchema: WebhookEventSchema<
  "checkout_session.expired",
  typeof CheckoutSessionSchema
> = webhookEvent("checkout_session.expired", CheckoutSessionSchema);

export const CustomerCreatedPayloadSchema: WebhookEventSchema<
  "customer.created",
  typeof CustomerSchema
> = webhookEvent("customer.created", CustomerSchema);

export const CustomerUpdatedPayloadSchema: WebhookEventSchema<
  "customer.updated",
  typeof CustomerSchema
> = webhookEvent("customer.updated", CustomerSchema);

export const ProductCreatedPayloadSchema: WebhookEventSchema<
  "product.created",
  typeof ProductSchema
> = webhookEvent("product.created", ProductSchema);

export const ProductUpdatedPayloadSchema: WebhookEventSchema<
  "product.updated",
  typeof ProductSchema
> = webhookEvent("product.updated", ProductSchema);

export const DiscountCreatedPayloadSchema: WebhookEventSchema<
  "discount.created",
  typeof DiscountSchema
> = webhookEvent("discount.created", DiscountSchema);

export const DiscountUpdatedPayloadSchema: WebhookEventSchema<
  "discount.updated",
  typeof DiscountSchema
> = webhookEvent("discount.updated", DiscountSchema);

export const DiscountDeletedPayloadSchema: WebhookEventSchema<
  "discount.deleted",
  typeof DiscountSchema
> = webhookEvent("discount.deleted", DiscountSchema);

export const EntitlementGrantCreatedPayloadSchema: WebhookEventSchema<
  "entitlement_grant.created",
  typeof EntitlementGrantSchema
> = webhookEvent("entitlement_grant.created", EntitlementGrantSchema);

export const EntitlementGrantDeliveredPayloadSchema: WebhookEventSchema<
  "entitlement_grant.delivered",
  typeof EntitlementGrantSchema
> = webhookEvent("entitlement_grant.delivered", EntitlementGrantSchema);

export const EntitlementGrantFailedPayloadSchema: WebhookEventSchema<
  "entitlement_grant.failed",
  typeof EntitlementGrantSchema
> = webhookEvent("entitlement_grant.failed", EntitlementGrantSchema);

export const EntitlementGrantRevokedPayloadSchema: WebhookEventSchema<
  "entitlement_grant.revoked",
  typeof EntitlementGrantSchema
> = webhookEvent("entitlement_grant.revoked", EntitlementGrantSchema);

export const PayoutCreatedPayloadSchema: WebhookEventSchema<
  "payout.created",
  typeof PayoutSchema
> = webhookEvent("payout.created", PayoutSchema);

export const PayoutOnHoldPayloadSchema: WebhookEventSchema<
  "payout.on_hold",
  typeof PayoutSchema
> = webhookEvent("payout.on_hold", PayoutSchema);

export const PayoutInProgressPayloadSchema: WebhookEventSchema<
  "payout.in_progress",
  typeof PayoutSchema
> = webhookEvent("payout.in_progress", PayoutSchema);

export const PayoutFailedPayloadSchema: WebhookEventSchema<
  "payout.failed",
  typeof PayoutSchema
> = webhookEvent("payout.failed", PayoutSchema);

export const PayoutSuccessPayloadSchema: WebhookEventSchema<
  "payout.success",
  typeof PayoutSchema
> = webhookEvent("payout.success", PayoutSchema);

/**
 * Every event type this release models with a typed schema and handler. It
 * equals the SDK's `WebhookEventType` union (enforced by a parity test), so a
 * new SDK event fails CI until core models it.
 */
export const KNOWN_WEBHOOK_EVENT_TYPES = [
  "payment.succeeded",
  "payment.failed",
  "payment.processing",
  "payment.cancelled",
  "refund.succeeded",
  "refund.failed",
  "dispute.opened",
  "dispute.expired",
  "dispute.accepted",
  "dispute.cancelled",
  "dispute.challenged",
  "dispute.won",
  "dispute.lost",
  "subscription.active",
  "subscription.on_hold",
  "subscription.renewed",
  "subscription.plan_changed",
  "subscription.cancelled",
  "subscription.failed",
  "subscription.expired",
  "subscription.updated",
  "subscription.paused",
  "subscription.unpaused",
  "subscription.update_payment_method",
  "subscription.past_due",
  "subscription.payment_method_inactive",
  "subscription.upcoming_resume",
  "subscription.reactivated",
  "invoice.finalized",
  "invoice.sent",
  "invoice.paid",
  "invoice.payment_failed",
  "invoice.past_due",
  "invoice.reopened",
  "invoice.voided",
  "invoice.marked_uncollectable",
  "license_key.created",
  "abandoned_checkout.detected",
  "abandoned_checkout.recovered",
  "dunning.started",
  "dunning.recovered",
  "credit.added",
  "credit.deducted",
  "credit.expired",
  "credit.rolled_over",
  "credit.rollover_forfeited",
  "credit.overage_charged",
  "credit.overage_reset",
  "credit.manual_adjustment",
  "credit.balance_low",
  "credit.auto_top_up.succeeded",
  "credit.auto_top_up.failed",
  "checkout_session.blocked",
  "checkout_session.created",
  "checkout_session.updated",
  "checkout_session.expired",
  "customer.created",
  "customer.updated",
  "product.created",
  "product.updated",
  "discount.created",
  "discount.updated",
  "discount.deleted",
  "entitlement_grant.created",
  "entitlement_grant.delivered",
  "entitlement_grant.failed",
  "entitlement_grant.revoked",
  "payout.created",
  "payout.on_hold",
  "payout.in_progress",
  "payout.failed",
  "payout.success",
] as const;

export type KnownWebhookEventType = (typeof KNOWN_WEBHOOK_EVENT_TYPES)[number];

/** Narrows an event `type` string to one this release models. */
export const isKnownWebhookEventType = (
  type: string,
): type is KnownWebhookEventType =>
  (KNOWN_WEBHOOK_EVENT_TYPES as readonly string[]).includes(type);

// Known event types are excluded from the fallback below so unmodeled/future
// types validate permissively (and dispatch via onPayload) instead of being
// rejected.
export const UnknownWebhookPayloadSchema = z.object({
  business_id: z.string(),
  type: z.string().refine((t) => !isKnownWebhookEventType(t), {
    message: "handled by a specific schema",
  }),
  timestamp: z.string().transform((d) => new Date(d)),
  data: z.record(z.any()),
});

// Explicit annotations keep the declaration emit of these unions small
// enough for the compiler to serialize.
const KnownWebhookPayloadSchema: z.ZodDiscriminatedUnion<
  "type",
  [
    typeof PaymentSucceededPayloadSchema,
    typeof PaymentFailedPayloadSchema,
    typeof PaymentProcessingPayloadSchema,
    typeof PaymentCancelledPayloadSchema,
    typeof RefundSucceededPayloadSchema,
    typeof RefundFailedPayloadSchema,
    typeof DisputeOpenedPayloadSchema,
    typeof DisputeExpiredPayloadSchema,
    typeof DisputeAcceptedPayloadSchema,
    typeof DisputeCancelledPayloadSchema,
    typeof DisputeChallengedPayloadSchema,
    typeof DisputeWonPayloadSchema,
    typeof DisputeLostPayloadSchema,
    typeof SubscriptionActivePayloadSchema,
    typeof SubscriptionOnHoldPayloadSchema,
    typeof SubscriptionRenewedPayloadSchema,
    typeof SubscriptionPlanChangedPayloadSchema,
    typeof SubscriptionCancelledPayloadSchema,
    typeof SubscriptionFailedPayloadSchema,
    typeof SubscriptionExpiredPayloadSchema,
    typeof SubscriptionUpdatedPayloadSchema,
    typeof SubscriptionPausedPayloadSchema,
    typeof SubscriptionUnpausedPayloadSchema,
    typeof SubscriptionUpdatePaymentMethodPayloadSchema,
    typeof SubscriptionPastDuePayloadSchema,
    typeof SubscriptionPaymentMethodInactivePayloadSchema,
    typeof SubscriptionUpcomingResumePayloadSchema,
    typeof SubscriptionReactivatedPayloadSchema,
    typeof InvoiceFinalizedPayloadSchema,
    typeof InvoiceSentPayloadSchema,
    typeof InvoicePaidPayloadSchema,
    typeof InvoicePaymentFailedPayloadSchema,
    typeof InvoicePastDuePayloadSchema,
    typeof InvoiceReopenedPayloadSchema,
    typeof InvoiceVoidedPayloadSchema,
    typeof InvoiceMarkedUncollectablePayloadSchema,
    typeof LicenseKeyCreatedPayloadSchema,
    typeof AbandonedCheckoutDetectedPayloadSchema,
    typeof AbandonedCheckoutRecoveredPayloadSchema,
    typeof DunningStartedPayloadSchema,
    typeof DunningRecoveredPayloadSchema,
    typeof CreditAddedPayloadSchema,
    typeof CreditDeductedPayloadSchema,
    typeof CreditExpiredPayloadSchema,
    typeof CreditRolledOverPayloadSchema,
    typeof CreditRolloverForfeitedPayloadSchema,
    typeof CreditOverageChargedPayloadSchema,
    typeof CreditOverageResetPayloadSchema,
    typeof CreditManualAdjustmentPayloadSchema,
    typeof CreditBalanceLowPayloadSchema,
    typeof CreditAutoTopUpSucceededPayloadSchema,
    typeof CreditAutoTopUpFailedPayloadSchema,
    typeof CheckoutSessionBlockedPayloadSchema,
    typeof CheckoutSessionCreatedPayloadSchema,
    typeof CheckoutSessionUpdatedPayloadSchema,
    typeof CheckoutSessionExpiredPayloadSchema,
    typeof CustomerCreatedPayloadSchema,
    typeof CustomerUpdatedPayloadSchema,
    typeof ProductCreatedPayloadSchema,
    typeof ProductUpdatedPayloadSchema,
    typeof DiscountCreatedPayloadSchema,
    typeof DiscountUpdatedPayloadSchema,
    typeof DiscountDeletedPayloadSchema,
    typeof EntitlementGrantCreatedPayloadSchema,
    typeof EntitlementGrantDeliveredPayloadSchema,
    typeof EntitlementGrantFailedPayloadSchema,
    typeof EntitlementGrantRevokedPayloadSchema,
    typeof PayoutCreatedPayloadSchema,
    typeof PayoutOnHoldPayloadSchema,
    typeof PayoutInProgressPayloadSchema,
    typeof PayoutFailedPayloadSchema,
    typeof PayoutSuccessPayloadSchema,
  ]
> = z.discriminatedUnion("type", [
  PaymentSucceededPayloadSchema,
  PaymentFailedPayloadSchema,
  PaymentProcessingPayloadSchema,
  PaymentCancelledPayloadSchema,
  RefundSucceededPayloadSchema,
  RefundFailedPayloadSchema,
  DisputeOpenedPayloadSchema,
  DisputeExpiredPayloadSchema,
  DisputeAcceptedPayloadSchema,
  DisputeCancelledPayloadSchema,
  DisputeChallengedPayloadSchema,
  DisputeWonPayloadSchema,
  DisputeLostPayloadSchema,
  SubscriptionActivePayloadSchema,
  SubscriptionOnHoldPayloadSchema,
  SubscriptionRenewedPayloadSchema,
  SubscriptionPlanChangedPayloadSchema,
  SubscriptionCancelledPayloadSchema,
  SubscriptionFailedPayloadSchema,
  SubscriptionExpiredPayloadSchema,
  SubscriptionUpdatedPayloadSchema,
  SubscriptionPausedPayloadSchema,
  SubscriptionUnpausedPayloadSchema,
  SubscriptionUpdatePaymentMethodPayloadSchema,
  SubscriptionPastDuePayloadSchema,
  SubscriptionPaymentMethodInactivePayloadSchema,
  SubscriptionUpcomingResumePayloadSchema,
  SubscriptionReactivatedPayloadSchema,
  InvoiceFinalizedPayloadSchema,
  InvoiceSentPayloadSchema,
  InvoicePaidPayloadSchema,
  InvoicePaymentFailedPayloadSchema,
  InvoicePastDuePayloadSchema,
  InvoiceReopenedPayloadSchema,
  InvoiceVoidedPayloadSchema,
  InvoiceMarkedUncollectablePayloadSchema,
  LicenseKeyCreatedPayloadSchema,
  AbandonedCheckoutDetectedPayloadSchema,
  AbandonedCheckoutRecoveredPayloadSchema,
  DunningStartedPayloadSchema,
  DunningRecoveredPayloadSchema,
  CreditAddedPayloadSchema,
  CreditDeductedPayloadSchema,
  CreditExpiredPayloadSchema,
  CreditRolledOverPayloadSchema,
  CreditRolloverForfeitedPayloadSchema,
  CreditOverageChargedPayloadSchema,
  CreditOverageResetPayloadSchema,
  CreditManualAdjustmentPayloadSchema,
  CreditBalanceLowPayloadSchema,
  CreditAutoTopUpSucceededPayloadSchema,
  CreditAutoTopUpFailedPayloadSchema,
  CheckoutSessionBlockedPayloadSchema,
  CheckoutSessionCreatedPayloadSchema,
  CheckoutSessionUpdatedPayloadSchema,
  CheckoutSessionExpiredPayloadSchema,
  CustomerCreatedPayloadSchema,
  CustomerUpdatedPayloadSchema,
  ProductCreatedPayloadSchema,
  ProductUpdatedPayloadSchema,
  DiscountCreatedPayloadSchema,
  DiscountUpdatedPayloadSchema,
  DiscountDeletedPayloadSchema,
  EntitlementGrantCreatedPayloadSchema,
  EntitlementGrantDeliveredPayloadSchema,
  EntitlementGrantFailedPayloadSchema,
  EntitlementGrantRevokedPayloadSchema,
  PayoutCreatedPayloadSchema,
  PayoutOnHoldPayloadSchema,
  PayoutInProgressPayloadSchema,
  PayoutFailedPayloadSchema,
  PayoutSuccessPayloadSchema,
]);

// Union of all modeled events plus the permissive fallback for unknown types.
export const WebhookPayloadSchema: z.ZodUnion<
  [typeof KnownWebhookPayloadSchema, typeof UnknownWebhookPayloadSchema]
> = z.union([KnownWebhookPayloadSchema, UnknownWebhookPayloadSchema]);

// expands the type, improves readability for type users
export type Resolve<T> = T extends Function ? T : { [K in keyof T]: T[K] };

export type WebhookPayload = z.infer<typeof WebhookPayloadSchema>;

// Helper type for handlers with context
export type HandlerWithContext<TContext, TPayload> = TContext extends void
  ? (payload: TPayload) => Promise<void>
  : (context: TContext, payload: TPayload) => Promise<void>;

export type WebhookEventHandlers<TContext = void> = {
  onPaymentSucceeded?: HandlerWithContext<
    TContext,
    z.infer<typeof PaymentSucceededPayloadSchema>
  >;

  onPaymentFailed?: HandlerWithContext<
    TContext,
    z.infer<typeof PaymentFailedPayloadSchema>
  >;

  onPaymentProcessing?: HandlerWithContext<
    TContext,
    z.infer<typeof PaymentProcessingPayloadSchema>
  >;

  onPaymentCancelled?: HandlerWithContext<
    TContext,
    z.infer<typeof PaymentCancelledPayloadSchema>
  >;

  onRefundSucceeded?: HandlerWithContext<
    TContext,
    z.infer<typeof RefundSucceededPayloadSchema>
  >;

  onRefundFailed?: HandlerWithContext<
    TContext,
    z.infer<typeof RefundFailedPayloadSchema>
  >;

  onDisputeOpened?: HandlerWithContext<
    TContext,
    z.infer<typeof DisputeOpenedPayloadSchema>
  >;

  onDisputeExpired?: HandlerWithContext<
    TContext,
    z.infer<typeof DisputeExpiredPayloadSchema>
  >;

  onDisputeAccepted?: HandlerWithContext<
    TContext,
    z.infer<typeof DisputeAcceptedPayloadSchema>
  >;

  onDisputeCancelled?: HandlerWithContext<
    TContext,
    z.infer<typeof DisputeCancelledPayloadSchema>
  >;

  onDisputeChallenged?: HandlerWithContext<
    TContext,
    z.infer<typeof DisputeChallengedPayloadSchema>
  >;

  onDisputeWon?: HandlerWithContext<
    TContext,
    z.infer<typeof DisputeWonPayloadSchema>
  >;

  onDisputeLost?: HandlerWithContext<
    TContext,
    z.infer<typeof DisputeLostPayloadSchema>
  >;

  onSubscriptionActive?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionActivePayloadSchema>
  >;

  onSubscriptionOnHold?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionOnHoldPayloadSchema>
  >;

  onSubscriptionRenewed?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionRenewedPayloadSchema>
  >;

  onSubscriptionPlanChanged?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionPlanChangedPayloadSchema>
  >;

  onSubscriptionCancelled?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionCancelledPayloadSchema>
  >;

  onSubscriptionFailed?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionFailedPayloadSchema>
  >;

  onSubscriptionExpired?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionExpiredPayloadSchema>
  >;

  onSubscriptionUpdated?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionUpdatedPayloadSchema>
  >;

  onSubscriptionPaused?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionPausedPayloadSchema>
  >;

  onSubscriptionUnpaused?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionUnpausedPayloadSchema>
  >;

  onSubscriptionUpdatePaymentMethod?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionUpdatePaymentMethodPayloadSchema>
  >;

  onSubscriptionPastDue?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionPastDuePayloadSchema>
  >;

  onSubscriptionPaymentMethodInactive?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionPaymentMethodInactivePayloadSchema>
  >;

  onSubscriptionUpcomingResume?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionUpcomingResumePayloadSchema>
  >;

  onSubscriptionReactivated?: HandlerWithContext<
    TContext,
    z.infer<typeof SubscriptionReactivatedPayloadSchema>
  >;

  onInvoiceFinalized?: HandlerWithContext<
    TContext,
    z.infer<typeof InvoiceFinalizedPayloadSchema>
  >;

  onInvoiceSent?: HandlerWithContext<
    TContext,
    z.infer<typeof InvoiceSentPayloadSchema>
  >;

  onInvoicePaid?: HandlerWithContext<
    TContext,
    z.infer<typeof InvoicePaidPayloadSchema>
  >;

  onInvoicePaymentFailed?: HandlerWithContext<
    TContext,
    z.infer<typeof InvoicePaymentFailedPayloadSchema>
  >;

  onInvoicePastDue?: HandlerWithContext<
    TContext,
    z.infer<typeof InvoicePastDuePayloadSchema>
  >;

  onInvoiceReopened?: HandlerWithContext<
    TContext,
    z.infer<typeof InvoiceReopenedPayloadSchema>
  >;

  onInvoiceVoided?: HandlerWithContext<
    TContext,
    z.infer<typeof InvoiceVoidedPayloadSchema>
  >;

  onInvoiceMarkedUncollectable?: HandlerWithContext<
    TContext,
    z.infer<typeof InvoiceMarkedUncollectablePayloadSchema>
  >;

  onLicenseKeyCreated?: HandlerWithContext<
    TContext,
    z.infer<typeof LicenseKeyCreatedPayloadSchema>
  >;

  onAbandonedCheckoutDetected?: HandlerWithContext<
    TContext,
    z.infer<typeof AbandonedCheckoutDetectedPayloadSchema>
  >;

  onAbandonedCheckoutRecovered?: HandlerWithContext<
    TContext,
    z.infer<typeof AbandonedCheckoutRecoveredPayloadSchema>
  >;

  onDunningStarted?: HandlerWithContext<
    TContext,
    z.infer<typeof DunningStartedPayloadSchema>
  >;

  onDunningRecovered?: HandlerWithContext<
    TContext,
    z.infer<typeof DunningRecoveredPayloadSchema>
  >;

  onCreditAdded?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditAddedPayloadSchema>
  >;

  onCreditDeducted?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditDeductedPayloadSchema>
  >;

  onCreditExpired?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditExpiredPayloadSchema>
  >;

  onCreditRolledOver?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditRolledOverPayloadSchema>
  >;

  onCreditRolloverForfeited?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditRolloverForfeitedPayloadSchema>
  >;

  onCreditOverageCharged?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditOverageChargedPayloadSchema>
  >;

  onCreditOverageReset?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditOverageResetPayloadSchema>
  >;

  onCreditManualAdjustment?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditManualAdjustmentPayloadSchema>
  >;

  onCreditBalanceLow?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditBalanceLowPayloadSchema>
  >;

  onCreditAutoTopUpSucceeded?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditAutoTopUpSucceededPayloadSchema>
  >;

  onCreditAutoTopUpFailed?: HandlerWithContext<
    TContext,
    z.infer<typeof CreditAutoTopUpFailedPayloadSchema>
  >;

  onCheckoutSessionBlocked?: HandlerWithContext<
    TContext,
    z.infer<typeof CheckoutSessionBlockedPayloadSchema>
  >;

  onCheckoutSessionCreated?: HandlerWithContext<
    TContext,
    z.infer<typeof CheckoutSessionCreatedPayloadSchema>
  >;

  onCheckoutSessionUpdated?: HandlerWithContext<
    TContext,
    z.infer<typeof CheckoutSessionUpdatedPayloadSchema>
  >;

  onCheckoutSessionExpired?: HandlerWithContext<
    TContext,
    z.infer<typeof CheckoutSessionExpiredPayloadSchema>
  >;

  onCustomerCreated?: HandlerWithContext<
    TContext,
    z.infer<typeof CustomerCreatedPayloadSchema>
  >;

  onCustomerUpdated?: HandlerWithContext<
    TContext,
    z.infer<typeof CustomerUpdatedPayloadSchema>
  >;

  onProductCreated?: HandlerWithContext<
    TContext,
    z.infer<typeof ProductCreatedPayloadSchema>
  >;

  onProductUpdated?: HandlerWithContext<
    TContext,
    z.infer<typeof ProductUpdatedPayloadSchema>
  >;

  onDiscountCreated?: HandlerWithContext<
    TContext,
    z.infer<typeof DiscountCreatedPayloadSchema>
  >;

  onDiscountUpdated?: HandlerWithContext<
    TContext,
    z.infer<typeof DiscountUpdatedPayloadSchema>
  >;

  onDiscountDeleted?: HandlerWithContext<
    TContext,
    z.infer<typeof DiscountDeletedPayloadSchema>
  >;

  onEntitlementGrantCreated?: HandlerWithContext<
    TContext,
    z.infer<typeof EntitlementGrantCreatedPayloadSchema>
  >;

  onEntitlementGrantDelivered?: HandlerWithContext<
    TContext,
    z.infer<typeof EntitlementGrantDeliveredPayloadSchema>
  >;

  onEntitlementGrantFailed?: HandlerWithContext<
    TContext,
    z.infer<typeof EntitlementGrantFailedPayloadSchema>
  >;

  onEntitlementGrantRevoked?: HandlerWithContext<
    TContext,
    z.infer<typeof EntitlementGrantRevokedPayloadSchema>
  >;

  onPayoutCreated?: HandlerWithContext<
    TContext,
    z.infer<typeof PayoutCreatedPayloadSchema>
  >;

  onPayoutOnHold?: HandlerWithContext<
    TContext,
    z.infer<typeof PayoutOnHoldPayloadSchema>
  >;

  onPayoutInProgress?: HandlerWithContext<
    TContext,
    z.infer<typeof PayoutInProgressPayloadSchema>
  >;

  onPayoutFailed?: HandlerWithContext<
    TContext,
    z.infer<typeof PayoutFailedPayloadSchema>
  >;

  onPayoutSuccess?: HandlerWithContext<
    TContext,
    z.infer<typeof PayoutSuccessPayloadSchema>
  >;
};

/**
 * The handler that `handleWebhookPayload` calls for each known event type.
 * `satisfies` keeps it exhaustive: adding a type to
 * `KNOWN_WEBHOOK_EVENT_TYPES` without a handler fails to compile.
 */
export const WEBHOOK_EVENT_HANDLER_NAMES = {
  "payment.succeeded": "onPaymentSucceeded",
  "payment.failed": "onPaymentFailed",
  "payment.processing": "onPaymentProcessing",
  "payment.cancelled": "onPaymentCancelled",
  "refund.succeeded": "onRefundSucceeded",
  "refund.failed": "onRefundFailed",
  "dispute.opened": "onDisputeOpened",
  "dispute.expired": "onDisputeExpired",
  "dispute.accepted": "onDisputeAccepted",
  "dispute.cancelled": "onDisputeCancelled",
  "dispute.challenged": "onDisputeChallenged",
  "dispute.won": "onDisputeWon",
  "dispute.lost": "onDisputeLost",
  "subscription.active": "onSubscriptionActive",
  "subscription.on_hold": "onSubscriptionOnHold",
  "subscription.renewed": "onSubscriptionRenewed",
  "subscription.plan_changed": "onSubscriptionPlanChanged",
  "subscription.cancelled": "onSubscriptionCancelled",
  "subscription.failed": "onSubscriptionFailed",
  "subscription.expired": "onSubscriptionExpired",
  "subscription.updated": "onSubscriptionUpdated",
  "subscription.paused": "onSubscriptionPaused",
  "subscription.unpaused": "onSubscriptionUnpaused",
  "subscription.update_payment_method": "onSubscriptionUpdatePaymentMethod",
  "subscription.past_due": "onSubscriptionPastDue",
  "subscription.payment_method_inactive": "onSubscriptionPaymentMethodInactive",
  "subscription.upcoming_resume": "onSubscriptionUpcomingResume",
  "subscription.reactivated": "onSubscriptionReactivated",
  "invoice.finalized": "onInvoiceFinalized",
  "invoice.sent": "onInvoiceSent",
  "invoice.paid": "onInvoicePaid",
  "invoice.payment_failed": "onInvoicePaymentFailed",
  "invoice.past_due": "onInvoicePastDue",
  "invoice.reopened": "onInvoiceReopened",
  "invoice.voided": "onInvoiceVoided",
  "invoice.marked_uncollectable": "onInvoiceMarkedUncollectable",
  "license_key.created": "onLicenseKeyCreated",
  "abandoned_checkout.detected": "onAbandonedCheckoutDetected",
  "abandoned_checkout.recovered": "onAbandonedCheckoutRecovered",
  "dunning.started": "onDunningStarted",
  "dunning.recovered": "onDunningRecovered",
  "credit.added": "onCreditAdded",
  "credit.deducted": "onCreditDeducted",
  "credit.expired": "onCreditExpired",
  "credit.rolled_over": "onCreditRolledOver",
  "credit.rollover_forfeited": "onCreditRolloverForfeited",
  "credit.overage_charged": "onCreditOverageCharged",
  "credit.overage_reset": "onCreditOverageReset",
  "credit.manual_adjustment": "onCreditManualAdjustment",
  "credit.balance_low": "onCreditBalanceLow",
  "credit.auto_top_up.succeeded": "onCreditAutoTopUpSucceeded",
  "credit.auto_top_up.failed": "onCreditAutoTopUpFailed",
  "checkout_session.blocked": "onCheckoutSessionBlocked",
  "checkout_session.created": "onCheckoutSessionCreated",
  "checkout_session.updated": "onCheckoutSessionUpdated",
  "checkout_session.expired": "onCheckoutSessionExpired",
  "customer.created": "onCustomerCreated",
  "customer.updated": "onCustomerUpdated",
  "product.created": "onProductCreated",
  "product.updated": "onProductUpdated",
  "discount.created": "onDiscountCreated",
  "discount.updated": "onDiscountUpdated",
  "discount.deleted": "onDiscountDeleted",
  "entitlement_grant.created": "onEntitlementGrantCreated",
  "entitlement_grant.delivered": "onEntitlementGrantDelivered",
  "entitlement_grant.failed": "onEntitlementGrantFailed",
  "entitlement_grant.revoked": "onEntitlementGrantRevoked",
  "payout.created": "onPayoutCreated",
  "payout.on_hold": "onPayoutOnHold",
  "payout.in_progress": "onPayoutInProgress",
  "payout.failed": "onPayoutFailed",
  "payout.success": "onPayoutSuccess",
} as const satisfies Record<KnownWebhookEventType, keyof WebhookEventHandlers>;
