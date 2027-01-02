import { z } from "zod/v3";

// Entity (`data`) schemas for Dodo Payments webhook events, mirroring the
// `WebhookPayload.*` types of the `dodopayments` SDK.
//
// Conventions:
// - Timestamp fields are transformed from ISO strings into Date objects, which
//   is long-standing @dodopayments/core behaviour that consumers rely on.
// - Every object is `.passthrough()`, so fields the API adds after this
//   release still reach webhook handlers instead of being stripped.
// - Fields added to the API after core 0.3.x are `.optional()` even where the
//   SDK marks them required, so a delivery that predates the field still
//   parses instead of failing with a 400 (which would make the sender retry).

/** A plain object schema that keeps unknown keys. */
const looseObject = <T extends z.ZodRawShape>(shape: T) =>
  z.object(shape).passthrough();

/** An ISO-8601 timestamp, parsed into a Date. */
const isoDate = () => z.string().transform((d) => new Date(d));

const metadataSchema = z.record(z.any());

const customerLimitedDetailsSchema = looseObject({
  customer_id: z.string(),
  email: z.string(),
  name: z.string(),
  metadata: metadataSchema.optional(),
  phone_number: z.string().nullable().optional(),
});

const billingAddressSchema = looseObject({
  country: z.string(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  street: z.string().nullable().optional(),
  zipcode: z.string().nullable().optional(),
});

/** A Dodo fee in minor units of `currency` (SDK `FeeAmount`). */
const feeAmountSchema = looseObject({
  amount: z.number(),
  currency: z.string(),
});

const customFieldResponseSchema = looseObject({
  key: z.string(),
  value: z.string(),
});

export const discountTypeSchema = z.enum(["flat", "percentage"]);

/** A single stacked discount applied to a payment or subscription. */
export const discountDetailSchema = looseObject({
  amount: z.number(),
  business_id: z.string(),
  code: z.string(),
  created_at: isoDate(),
  discount_id: z.string(),
  metadata: metadataSchema,
  position: z.number(),
  preserve_on_plan_change: z.boolean(),
  restricted_to: z.array(z.string()),
  times_used: z.number(),
  type: discountTypeSchema,
  cycles_remaining: z.number().nullable().optional(),
  expires_at: isoDate().nullable().optional(),
  name: z.string().nullable().optional(),
  subscription_cycles: z.number().nullable().optional(),
  usage_limit: z.number().nullable().optional(),
});

export const disputeStageSchema = z.enum([
  "pre_dispute",
  "dispute",
  "pre_arbitration",
]);

export const disputeStatusSchema = z.enum([
  "dispute_opened",
  "dispute_expired",
  "dispute_accepted",
  "dispute_cancelled",
  "dispute_challenged",
  "dispute_won",
  "dispute_lost",
]);

export const refundStatusSchema = z.enum([
  "succeeded",
  "failed",
  "pending",
  "review",
]);

export const intentStatusSchema = z.enum([
  "succeeded",
  "failed",
  "cancelled",
  "processing",
  "requires_customer_action",
  "requires_merchant_action",
  "requires_payment_method",
  "requires_confirmation",
  "requires_capture",
  "partially_captured",
  "partially_captured_and_capturable",
]);

/** `stripe`/`adyen` for BYOP routes; `dodo` for payments Dodo processed. */
export const paymentProviderSchema = z.enum(["stripe", "adyen", "dodo"]);

export const timeIntervalSchema = z.enum(["Day", "Week", "Month", "Year"]);

/** Why a payment was charged (SDK `ChargeType`). */
export const chargeTypeSchema = z.enum([
  "new",
  "renewal",
  "plan_change",
  "on_demand",
]);

/** SDK `ThreeDSFlow`. */
export const threeDSFlowSchema = z.enum(["challenge", "frictionless"]);

/** SDK `ThreeDSStatus`. */
export const threeDSStatusSchema = z.enum([
  "authenticated",
  "attempt_acknowledged",
  "exempted",
  "failed",
  "not_supported",
  "processing_error",
]);

/** SDK `RefundNetworkReferenceType`. */
export const refundNetworkReferenceTypeSchema = z.enum([
  "acquirer_reference_number",
  "system_trace_audit_number",
  "retrieval_reference_number",
  "other",
]);

/** `normal` subscriptions charge on renewal; `invoice_led` ones invoice. */
export const billingModeSchema = z.enum(["normal", "invoice_led"]);

/** SDK `CollectionMethod`. */
export const collectionMethodSchema = z.enum(["auto_charge", "manual"]);

/** The policies the customer accepted at checkout (SDK `AcceptedPolicy`). */
export const acceptedPolicySchema = looseObject({
  brand_id: z.string(),
  terms_of_service: z.string(),
  privacy_policy: z.string().nullable().optional(),
  refund_policy: z.string().nullable().optional(),
});

/** A billed period of one subscription (SDK `SubscriptionServicePeriod`). */
export const subscriptionServicePeriodSchema = looseObject({
  ends_at: isoDate(),
  /** Decimal string. */
  proration_factor: z.string(),
  starts_at: isoDate(),
  subscription_id: z.string(),
});

const refundListItemSchema = looseObject({
  business_id: z.string(),
  created_at: isoDate(),
  is_partial: z.boolean(),
  payment_id: z.string(),
  refund_id: z.string(),
  status: refundStatusSchema,
  amount: z.number().nullable().optional(),
  currency: z.string().nullable().optional(),
  reason: z.string().nullable().optional(),
});

// The smaller `Dispute` shape embedded in `Payment.disputes[]` — it has no
// brand_id/customer/payment_provider (those only appear on the standalone
// `GetDispute` below).
const disputeSchema = looseObject({
  amount: z.string(),
  business_id: z.string(),
  created_at: isoDate(),
  currency: z.string(),
  dispute_id: z.string(),
  dispute_stage: disputeStageSchema,
  dispute_status: disputeStatusSchema,
  payment_id: z.string(),
  is_resolved_by_rdr: z.boolean().nullable().optional(),
  remarks: z.string().nullable().optional(),
  /** Deadline to respond to the dispute. */
  respond_by: isoDate().optional(),
  fee: feeAmountSchema.nullable().optional(),
});

// The full `GetDispute` shape used by the standalone dispute.* webhooks.
const getDisputeSchema = looseObject({
  amount: z.string(),
  brand_id: z.string(),
  business_id: z.string(),
  created_at: isoDate(),
  currency: z.string(),
  customer: customerLimitedDetailsSchema,
  dispute_id: z.string(),
  dispute_stage: disputeStageSchema,
  dispute_status: disputeStatusSchema,
  payment_id: z.string(),
  payment_provider: paymentProviderSchema,
  is_resolved_by_rdr: z.boolean().nullable().optional(),
  reason: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
  /** Deadline to respond to the dispute. */
  respond_by: isoDate().optional(),
  /** The policies the customer accepted on the disputed payment. */
  accepted_policies: z.array(acceptedPolicySchema).optional(),
  terms_accepted_at: isoDate().nullable().optional(),
  /** Last save of the draft evidence; `null` when there is no draft. */
  draft_updated_at: isoDate().nullable().optional(),
  fee: feeAmountSchema.nullable().optional(),
  /** The card network, for example `visa`. */
  network: z.string().nullable().optional(),
  /** The network's reason code, for example `10.4`. */
  network_reason_code: z.string().nullable().optional(),
  reason_title: z.string().nullable().optional(),
});

export const PaymentSchema = looseObject({
  payload_type: z.literal("Payment"),
  billing: billingAddressSchema,
  brand_id: z.string(),
  business_id: z.string(),
  created_at: isoDate(),
  currency: z.string(),
  customer: customerLimitedDetailsSchema,
  digital_products_delivered: z.boolean(),
  disputes: z.array(disputeSchema),
  is_update_payment_method: z.boolean(),
  metadata: metadataSchema,
  payment_id: z.string(),
  payment_provider: paymentProviderSchema,
  refunds: z.array(refundListItemSchema),
  retry_attempt: z.number(),
  settlement_amount: z.number(),
  settlement_currency: z.string(),
  total_amount: z.number(),
  /** The policies the customer accepted at checkout. */
  accepted_policies: z.array(acceptedPolicySchema).optional(),
  /** `true` when the payment bills metered usage. */
  includes_usage: z.boolean().optional(),
  /** `true` when one payment covers several subscriptions. */
  is_multi_subscription: z.boolean().optional(),
  /** The subscription periods this payment covers. */
  service_periods: z.array(subscriptionServicePeriodSchema).optional(),
  /** Every subscription this payment covers. */
  subscription_ids: z.array(z.string()).optional(),
  terms_accepted: z.boolean().optional(),
  terms_accepted_at: isoDate().nullable().optional(),
  card_exp_month: z.string().nullable().optional(),
  card_exp_year: z.string().nullable().optional(),
  card_holder_name: z.string().nullable().optional(),
  card_issuing_country: z.string().nullable().optional(),
  card_last_four: z.string().nullable().optional(),
  card_network: z.string().nullable().optional(),
  card_type: z.string().nullable().optional(),
  charge_type: chargeTypeSchema.nullable().optional(),
  checkout_session_id: z.string().nullable().optional(),
  custom_field_responses: z
    .array(customFieldResponseSchema)
    .nullable()
    .optional(),
  /** @deprecated Use `discounts` instead. */
  discount_id: z.string().nullable().optional(),
  discounts: z.array(discountDetailSchema).nullable().optional(),
  error_code: z.string().nullable().optional(),
  error_message: z.string().nullable().optional(),
  invoice_id: z.string().nullable().optional(),
  invoice_url: z.string().nullable().optional(),
  payment_link: z.string().nullable().optional(),
  payment_method: z.string().nullable().optional(),
  payment_method_id: z.string().nullable().optional(),
  payment_method_type: z.string().nullable().optional(),
  product_cart: z
    .array(
      looseObject({
        product_id: z.string(),
        quantity: z.number(),
      }),
    )
    .nullable()
    .optional(),
  refund_status: z.enum(["partial", "full"]).nullable().optional(),
  settlement_fee: z.number().nullable().optional(),
  settlement_tax: z.number().nullable().optional(),
  status: intentStatusSchema.nullable().optional(),
  subscription_id: z.string().nullable().optional(),
  tax: z.number().nullable().optional(),
  three_ds_flow: threeDSFlowSchema.nullable().optional(),
  three_ds_status: threeDSStatusSchema.nullable().optional(),
  three_ds_version: z.string().nullable().optional(),
  updated_at: isoDate().nullable().optional(),
});

export const cbbOverageBehaviorSchema = z.enum([
  "forgive_at_reset",
  "invoice_at_billing",
  "carry_deficit",
  "carry_deficit_auto_repay",
]);

export const subscriptionStatusSchema = z.enum([
  "pending",
  "active",
  "on_hold",
  "paused",
  "cancelled",
  "failed",
  "expired",
  "past_due",
]);

export const cancellationFeedbackSchema = z.enum([
  "too_expensive",
  "missing_features",
  "switched_service",
  "unused",
  "customer_service",
  "low_quality",
  "too_complex",
  "other",
]);

/** Who cancelled a subscription (SDK `SubscriptionCancelledBy`). */
export const subscriptionCancelledBySchema = looseObject({
  actor_type: z.enum(["customer", "merchant_user", "api_key", "dodo_team"]),
  email: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
});

const creditEntitlementCartResponseSchema = looseObject({
  credit_entitlement_id: z.string(),
  credit_entitlement_name: z.string(),
  credits_amount: z.string(),
  overage_balance: z.string(),
  overage_behavior: cbbOverageBehaviorSchema,
  overage_enabled: z.boolean(),
  product_id: z.string(),
  remaining_balance: z.string(),
  rollover_enabled: z.boolean(),
  unit: z.string(),
  expires_at_renewal: z.boolean().optional(),
  expires_after_days: z.number().nullable().optional(),
  low_balance_threshold_percent: z.number().nullable().optional(),
  max_rollover_count: z.number().nullable().optional(),
  overage_limit: z.string().nullable().optional(),
  rollover_percentage: z.number().nullable().optional(),
  rollover_timeframe_count: z.number().nullable().optional(),
  rollover_timeframe_interval: timeIntervalSchema.nullable().optional(),
});

const meterCreditEntitlementCartResponseSchema = looseObject({
  credit_entitlement_id: z.string(),
  meter_id: z.string(),
  meter_name: z.string(),
  meter_units_per_credit: z.string(),
  product_id: z.string(),
});

const meterCartResponseItemSchema = looseObject({
  currency: z.string(),
  free_threshold: z.number(),
  measurement_unit: z.string(),
  meter_id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  price_per_unit: z.string().nullable().optional(),
});

export const scheduledPlanChangeSchema = looseObject({
  id: z.string(),
  addons: z.array(
    looseObject({
      addon_id: z.string(),
      name: z.string(),
      quantity: z.number(),
    }),
  ),
  created_at: isoDate(),
  effective_at: isoDate(),
  product_id: z.string(),
  quantity: z.number(),
  product_description: z.string().nullable().optional(),
  product_name: z.string().nullable().optional(),
});

export const SubscriptionSchema = looseObject({
  payload_type: z.literal("Subscription"),
  addons: z.array(
    looseObject({
      addon_id: z.string(),
      quantity: z.number(),
    }),
  ),
  billing: billingAddressSchema,
  brand_id: z.string(),
  cancel_at_next_billing_date: z.boolean(),
  created_at: isoDate(),
  credit_entitlement_cart: z.array(creditEntitlementCartResponseSchema),
  currency: z.string(),
  customer: customerLimitedDetailsSchema,
  metadata: metadataSchema,
  meter_credit_entitlement_cart: z.array(
    meterCreditEntitlementCartResponseSchema,
  ),
  meters: z.array(meterCartResponseItemSchema),
  next_billing_date: isoDate(),
  on_demand: z.boolean(),
  payment_frequency_count: z.number(),
  payment_frequency_interval: timeIntervalSchema,
  previous_billing_date: isoDate(),
  product_id: z.string(),
  quantity: z.number(),
  recurring_pre_tax_amount: z.number(),
  status: subscriptionStatusSchema,
  subscription_id: z.string(),
  subscription_period_count: z.number(),
  subscription_period_interval: timeIntervalSchema,
  tax_inclusive: z.boolean(),
  trial_period_days: z.number(),
  billing_mode: billingModeSchema.optional(),
  /** `true` when the subscription has a saved payment method. */
  has_payment_method: z.boolean().optional(),
  pause_at_next_billing_date: z.boolean().optional(),
  trial_type: z.enum(["none", "free", "paid"]).optional(),
  cancellation_comment: z.string().nullable().optional(),
  cancellation_feedback: cancellationFeedbackSchema.nullable().optional(),
  cancelled_at: isoDate().nullable().optional(),
  /** `null` when no caller is known, e.g. a system cancel. */
  cancelled_by: subscriptionCancelledBySchema.nullable().optional(),
  collection_method: collectionMethodSchema.nullable().optional(),
  custom_field_responses: z
    .array(customFieldResponseSchema)
    .nullable()
    .optional(),
  customer_business_name: z.string().nullable().optional(),
  /** @deprecated Use `discounts[].cycles_remaining` instead. */
  discount_cycles_remaining: z.number().nullable().optional(),
  /** @deprecated Use `discounts` instead. */
  discount_id: z.string().nullable().optional(),
  discounts: z.array(discountDetailSchema).nullable().optional(),
  expires_at: isoDate().nullable().optional(),
  paused_at: isoDate().nullable().optional(),
  /** When the `past_due` grace period ends (then `on_hold`/`cancelled`). */
  past_due_ends_at: isoDate().nullable().optional(),
  /** The payment behind the event; only set on `subscription.renewed`. */
  payment_id: z.string().nullable().optional(),
  payment_method_id: z.string().nullable().optional(),
  /** Days from invoice finalise to due date (invoice-led billing). */
  payment_terms_days: z.number().nullable().optional(),
  /** When a paused subscription, or a scheduled pause, resumes. */
  resumes_at: isoDate().nullable().optional(),
  scheduled_change: scheduledPlanChangeSchema.nullable().optional(),
  tax_id: z.string().nullable().optional(),
  trial_amount: z.number().nullable().optional(),
  trial_end: isoDate().nullable().optional(),
  trial_start: isoDate().nullable().optional(),
});

export const RefundSchema = looseObject({
  payload_type: z.literal("Refund"),
  brand_id: z.string(),
  business_id: z.string(),
  created_at: isoDate(),
  customer: customerLimitedDetailsSchema,
  is_partial: z.boolean(),
  metadata: metadataSchema,
  payment_id: z.string(),
  refund_id: z.string(),
  status: refundStatusSchema,
  /** `true` when the refund was issued through Ethoca dispute alerts. */
  is_refunded_by_ethoca: z.boolean().optional(),
  amount: z.number().nullable().optional(),
  currency: z.string().nullable().optional(),
  fee: feeAmountSchema.nullable().optional(),
  network_reference: z.string().nullable().optional(),
  network_reference_type: refundNetworkReferenceTypeSchema
    .nullable()
    .optional(),
  network_reference_updated_at: isoDate().nullable().optional(),
  reason: z.string().nullable().optional(),
});

export const DisputeSchema = getDisputeSchema.extend({
  payload_type: z.literal("Dispute"),
});

export const licenseKeyStatusSchema = z.enum(["active", "expired", "disabled"]);

export const LicenseKeySchema = looseObject({
  payload_type: z.literal("LicenseKey"),
  id: z.string(),
  brand_id: z.string(),
  business_id: z.string(),
  created_at: isoDate(),
  customer_id: z.string(),
  instances_count: z.number(),
  key: z.string(),
  product_id: z.string(),
  source: z.enum(["auto", "import", "manual"]),
  status: licenseKeyStatusSchema,
  activations_limit: z.number().nullable().optional(),
  expires_at: isoDate().nullable().optional(),
  payment_id: z.string().nullable().optional(),
  subscription_id: z.string().nullable().optional(),
});

export const CreditLedgerEntrySchema = looseObject({
  payload_type: z.literal("CreditLedgerEntry"),
  id: z.string(),
  amount: z.string(),
  balance_after: z.string(),
  balance_before: z.string(),
  brand_id: z.string(),
  business_id: z.string(),
  created_at: isoDate(),
  credit_entitlement_id: z.string(),
  customer_id: z.string(),
  is_credit: z.boolean(),
  metadata: metadataSchema,
  overage_after: z.string(),
  overage_before: z.string(),
  transaction_type: z.enum([
    "credit_added",
    "credit_deducted",
    "credit_expired",
    "credit_rolled_over",
    "rollover_forfeited",
    "overage_charged",
    "overage_reset",
    "auto_top_up",
    "manual_adjustment",
    "refund",
  ]),
  description: z.string().nullable().optional(),
  grant_id: z.string().nullable().optional(),
  reference_id: z.string().nullable().optional(),
  reference_type: z.string().nullable().optional(),
});

export const CreditBalanceLowSchema = looseObject({
  payload_type: z.literal("CreditBalanceLow"),
  available_balance: z.string(),
  brand_id: z.string(),
  credit_entitlement_id: z.string(),
  credit_entitlement_name: z.string(),
  customer_id: z.string(),
  subscription_credits_amount: z.string(),
  subscription_id: z.string(),
  threshold_amount: z.string(),
  threshold_percent: z.number(),
});

export const CreditAutoTopUpSchema = looseObject({
  payload_type: z.literal("CreditAutoTopUp"),
  brand_id: z.string(),
  credit_entitlement_id: z.string(),
  credit_entitlement_name: z.string(),
  customer_id: z.string(),
  subscription_id: z.string(),
  // Charged amount in minor units of `currency`.
  amount: z.number().nullable().optional(),
  // Credits of the refill; null when no charge was written.
  credits: z.string().nullable().optional(),
  currency: z.string().nullable().optional(),
  failure_reason: z.string().nullable().optional(),
  invoice_id: z.string().nullable().optional(),
  payment_id: z.string().nullable().optional(),
});

export const CheckoutSessionBlockedSchema = looseObject({
  payload_type: z.literal("CheckoutSessionBlocked"),
  checkout_session_id: z.string(),
  message: z.string(),
  domain: z.string().nullable().optional(),
});

/** The `data` of `checkout_session.created`, `.updated` and `.expired`. */
export const CheckoutSessionSchema = looseObject({
  payload_type: z.literal("CheckoutSession"),
  billing_address: looseObject({
    city: z.string().nullable().optional(),
    country: z.string().nullable().optional(),
    state: z.string().nullable().optional(),
    street: z.string().nullable().optional(),
    zipcode: z.string().nullable().optional(),
  }),
  checkout_session_id: z.string(),
  created_at: isoDate(),
  discount_codes: z.array(z.string()),
  expires_at: isoDate(),
  origin: z.enum(["merchant", "recovery", "dunning"]),
  product_cart: z.array(
    looseObject({
      product_id: z.string(),
      quantity: z.number(),
      /** Set by the merchant for a pay-what-you-want product. */
      amount: z.number().nullable().optional(),
    }),
  ),
  session_type: z.enum(["one_time", "subscription"]),
  /** `expired` does not cancel a payment: `payment.succeeded` is the proof. */
  status: z.enum(["open", "paid", "expired"]),
  updated_at: isoDate(),
  billing_currency: z.string().nullable().optional(),
  customer_email: z.string().nullable().optional(),
  customer_id: z.string().nullable().optional(),
  customer_name: z.string().nullable().optional(),
  metadata: z.unknown(),
  payment_id: z.string().nullable().optional(),
  payment_status: intentStatusSchema.nullable().optional(),
});

/** The `data` of every `customer.*` webhook. */
export const CustomerSchema = looseObject({
  payload_type: z.literal("Customer"),
  business_id: z.string(),
  created_at: isoDate(),
  customer_id: z.string(),
  email: z.string(),
  name: z.string(),
  blocked_at: isoDate().nullable().optional(),
  blocklist_entry_id: z.string().nullable().optional(),
  metadata: metadataSchema.optional(),
  phone_number: z.string().nullable().optional(),
  /** The language of the customer emails. `null` gives English. */
  preferred_locale: z.string().nullable().optional(),
});

/** The `data` of every `discount.*` webhook. */
export const DiscountSchema = looseObject({
  payload_type: z.literal("Discount"),
  /** Basis points for a `percentage` discount (540 is 5.4%). */
  amount: z.number(),
  business_id: z.string(),
  code: z.string(),
  created_at: isoDate(),
  customer_eligibility: z.enum(["any", "first_time", "existing", "specific"]),
  discount_id: z.string(),
  metadata: metadataSchema,
  preserve_on_plan_change: z.boolean(),
  /** Product and add-on IDs. Empty covers all items. */
  restricted_to: z.array(z.string()),
  times_used: z.number(),
  type: discountTypeSchema,
  currency_options: z
    .array(
      looseObject({
        currency: z.string(),
        is_default: z.boolean(),
        minimum_subtotal: z.number(),
        max_amount_possible: z.number().nullable().optional(),
      }),
    )
    .optional(),
  /** `null` for a live discount. */
  deleted_at: isoDate().nullable().optional(),
  expires_at: isoDate().nullable().optional(),
  name: z.string().nullable().optional(),
  per_customer_usage_limit: z.number().nullable().optional(),
  starts_at: isoDate().nullable().optional(),
  subscription_cycles: z.number().nullable().optional(),
  times_reserved: z.number().nullable().optional(),
  usage_limit: z.number().nullable().optional(),
});

export const AbandonedCheckoutSchema = looseObject({
  payload_type: z.literal("AbandonedCheckout"),
  abandoned_at: isoDate(),
  abandonment_reason: z.enum(["payment_failed", "checkout_incomplete"]),
  brand_id: z.string(),
  customer_id: z.string(),
  payment_id: z.string(),
  status: z.enum([
    "abandoned",
    "recovering",
    "recovered",
    "exhausted",
    "opted_out",
  ]),
  recovered_payment_id: z.string().nullable().optional(),
});

export const DunningAttemptSchema = looseObject({
  payload_type: z.literal("DunningAttempt"),
  brand_id: z.string(),
  created_at: isoDate(),
  customer_id: z.string(),
  status: z.enum(["recovering", "recovered", "exhausted"]),
  subscription_id: z.string(),
  trigger_state: z.enum(["on_hold", "cancelled", "past_due"]),
  payment_id: z.string().nullable().optional(),
});

export const entitlementIntegrationTypeSchema = z.enum([
  "discord",
  "telegram",
  "github",
  "figma",
  "framer",
  "notion",
  "digital_files",
  "license_key",
  "feature_flag",
]);

export const featureTypeSchema = z.enum(["boolean"]);

const entitlementFeatureSchema = looseObject({
  feature_id: z.string(),
  feature_type: featureTypeSchema,
});

const licenseKeyGrantSchema = looseObject({
  activations_used: z.number(),
  key: z.string(),
  activations_limit: z.number().nullable().optional(),
  expires_at: isoDate().nullable().optional(),
});

const digitalProductDeliveryFileSchema = looseObject({
  download_url: z.string(),
  expires_in: z.number(),
  file_id: z.string(),
  filename: z.string(),
  content_type: z.string().nullable().optional(),
  file_size: z.number().nullable().optional(),
});

const digitalProductDeliverySchema = looseObject({
  files: z.array(digitalProductDeliveryFileSchema),
  external_url: z.string().nullable().optional(),
  instructions: z.string().nullable().optional(),
});

export const EntitlementGrantSchema = looseObject({
  payload_type: z.literal("EntitlementGrant"),
  id: z.string(),
  brand_id: z.string(),
  business_id: z.string(),
  created_at: isoDate(),
  customer_id: z.string(),
  entitlement_id: z.string(),
  integration_type: entitlementIntegrationTypeSchema,
  metadata: metadataSchema,
  status: z.enum(["Pending", "Delivered", "Failed", "Revoked"]),
  updated_at: isoDate(),
  delivered_at: isoDate().nullable().optional(),
  digital_product_delivery: digitalProductDeliverySchema.nullable().optional(),
  error_code: z.string().nullable().optional(),
  error_message: z.string().nullable().optional(),
  feature: entitlementFeatureSchema.nullable().optional(),
  license_key: licenseKeyGrantSchema.nullable().optional(),
  oauth_expires_at: isoDate().nullable().optional(),
  oauth_url: z.string().nullable().optional(),
  payment_id: z.string().nullable().optional(),
  revocation_reason: z.string().nullable().optional(),
  revoked_at: isoDate().nullable().optional(),
  subscription_id: z.string().nullable().optional(),
});

/** Price fields that the three SDK `Price` variants share. */
const priceFields = {
  currency: z.string(),
  /** @deprecated Rounded to a whole percent. Use `discount_bps` instead. */
  discount: z.number().optional(),
  discount_bps: z.number().nullable().optional(),
  purchasing_power_parity: z.boolean().optional(),
  tax_inclusive: z.boolean().nullable().optional(),
};

/** Billing fields of the `recurring_price` and `usage_based_price` variants. */
const billingPeriodFields = {
  payment_frequency_count: z.number(),
  payment_frequency_interval: timeIntervalSchema,
  subscription_period_count: z.number(),
  subscription_period_interval: timeIntervalSchema,
};

/** SDK `Price`. Amounts are in minor units of `currency`. */
const priceSchema = z.discriminatedUnion("type", [
  looseObject({
    ...priceFields,
    type: z.literal("one_time_price"),
    price: z.number(),
    pay_what_you_want: z.boolean().optional(),
    suggested_price: z.number().nullable().optional(),
  }),
  looseObject({
    ...priceFields,
    ...billingPeriodFields,
    type: z.literal("recurring_price"),
    price: z.number(),
    trial_amount: z.number().nullable().optional(),
    trial_apply_discounts: z.boolean().nullable().optional(),
    trial_payment_method_optional: z.boolean().optional(),
    trial_period_days: z.number().optional(),
    zero_amount_payment_method_optional: z.boolean().optional(),
  }),
  looseObject({
    ...priceFields,
    ...billingPeriodFields,
    type: z.literal("usage_based_price"),
    fixed_price: z.number(),
    meters: z
      .array(
        looseObject({
          meter_id: z.string(),
          credit_entitlement_id: z.string().nullable().optional(),
          description: z.string().nullable().optional(),
          free_threshold: z.number().nullable().optional(),
          measurement_unit: z.string().nullable().optional(),
          meter_units_per_credit: z.string().nullable().optional(),
          name: z.string().nullable().optional(),
          price_per_unit: z.string().nullable().optional(),
        }),
      )
      .nullable()
      .optional(),
    usage_threshold_amount: z.number().nullable().optional(),
    usage_threshold_failure_action: z
      .enum(["hold", "continue"])
      .nullable()
      .optional(),
  }),
]);

/** A credit entitlement of a product (SDK `CreditEntitlementMappingResponse`). */
const productCreditEntitlementSchema = looseObject({
  id: z.string(),
  auto_top_up: looseObject({
    enabled: z.boolean(),
    credits: z.string().nullable().optional(),
    max_refills_per_period: z.number().nullable().optional(),
    threshold: z.string().nullable().optional(),
  }),
  credit_entitlement_id: z.string(),
  credit_entitlement_name: z.string(),
  credit_entitlement_unit: z.string(),
  credits_amount: z.string(),
  expires_at_renewal: z.boolean(),
  overage_behavior: cbbOverageBehaviorSchema,
  overage_enabled: z.boolean(),
  proration_behavior: z.enum(["prorate", "no_prorate"]),
  rollover_enabled: z.boolean(),
  trial_credits_expire_after_trial: z.boolean(),
  currency: z.string().nullable().optional(),
  expires_after_days: z.number().nullable().optional(),
  low_balance_threshold_percent: z.number().nullable().optional(),
  max_rollover_count: z.number().nullable().optional(),
  overage_limit: z.string().nullable().optional(),
  price_per_unit: z.string().nullable().optional(),
  rollover_percentage: z.number().nullable().optional(),
  rollover_timeframe_count: z.number().nullable().optional(),
  rollover_timeframe_interval: timeIntervalSchema.nullable().optional(),
  trial_credits: z.string().nullable().optional(),
});

/** The `data` of every `product.*` webhook. */
export const ProductSchema = looseObject({
  payload_type: z.literal("Product"),
  brand_id: z.string(),
  business_id: z.string(),
  created_at: isoDate(),
  credit_entitlements: z.array(productCreditEntitlementSchema),
  entitlements: z.array(
    looseObject({
      id: z.string(),
      /** The keys depend on `integration_type`. */
      integration_config: z.record(z.any()),
      integration_type: entitlementIntegrationTypeSchema,
      name: z.string(),
      description: z.string().nullable().optional(),
    }),
  ),
  is_archived: z.boolean(),
  is_recurring: z.boolean(),
  /** @deprecated Use `entitlements` instead. */
  license_key_enabled: z.boolean(),
  metadata: metadataSchema,
  price: priceSchema,
  product_id: z.string(),
  tax_category: z.string(),
  updated_at: isoDate(),
  addons: z.array(z.string()).nullable().optional(),
  description: z.string().nullable().optional(),
  /**
   * @deprecated Use `entitlements` instead. The files are not those of an
   * entitlement grant: they have `file_name` and `url`, and `files` can be
   * `null`. The SDK type does not show this.
   */
  digital_product_delivery: looseObject({
    external_url: z.string().nullable().optional(),
    files: z
      .array(
        looseObject({
          file_id: z.string(),
          file_name: z.string().optional(),
          url: z.string().optional(),
        }),
      )
      .nullable()
      .optional(),
    instructions: z.string().nullable().optional(),
  })
    .nullable()
    .optional(),
  image: z.string().nullable().optional(),
  /** @deprecated Use `entitlements` instead. */
  license_key_activation_message: z.string().nullable().optional(),
  /** @deprecated Use `entitlements` instead. */
  license_key_activations_limit: z.number().nullable().optional(),
  license_key_duration: looseObject({
    count: z.number(),
    interval: timeIntervalSchema,
  })
    .nullable()
    .optional(),
  name: z.string().nullable().optional(),
  pricing_mode: z.enum(["by_currency", "by_country"]).nullable().optional(),
  product_collection_id: z.string().nullable().optional(),
  receipt_note: z.string().nullable().optional(),
});

export const payoutStatusSchema = z.enum([
  "not_initiated",
  "in_progress",
  "on_hold",
  "failed",
  "success",
]);

// Shared payout `data` shape across every payout.* event (all five events
// carry the same payload).
export const PayoutSchema = looseObject({
  /** Optional: payout deliveries from before core 1.0.0 may omit it. */
  payload_type: z.literal("Payout").optional(),
  amount: z.number(),
  business_id: z.string(),
  /** @deprecated Use the v3 payout breakup endpoints instead. */
  chargebacks: z.number(),
  created_at: isoDate(),
  currency: z.string(),
  fee: z.number(),
  payment_method: z.string(),
  payout_id: z.string(),
  /** @deprecated Use the v3 payout breakup endpoints instead. */
  refunds: z.number(),
  status: payoutStatusSchema,
  /** @deprecated Use the v3 payout breakup endpoints instead. */
  tax: z.number(),
  updated_at: isoDate(),
  name: z.string().nullable().optional(),
  payout_document_url: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
});

export const invoiceStatusSchema = z.enum([
  "open",
  "paid",
  "void",
  "draft",
  "past_due",
  "uncollectable",
]);

export const dunningStateSchema = z.enum([
  "not_started",
  "active",
  "paused",
  "exhausted",
]);

const invoiceCustomerSchema = looseObject({
  billing_address: looseObject({
    city: z.string().nullable().optional(),
    country: z.string().nullable().optional(),
    state: z.string().nullable().optional(),
    street: z.string().nullable().optional(),
    zipcode: z.string().nullable().optional(),
  }),
  cc_emails: z.array(z.string()),
  customer_id: z.string(),
  email: z.string().nullable().optional(),
  tax_id: z.string().nullable().optional(),
});

/** How often the invoice lines bill (`mixed`: several intervals). */
const invoiceFrequencySchema = z.discriminatedUnion("type", [
  looseObject({ type: z.literal("one_time") }),
  looseObject({
    type: z.literal("recurring"),
    count: z.number(),
    interval: timeIntervalSchema,
  }),
  looseObject({ type: z.literal("mixed") }),
]);

/** SDK `InvoiceLine`; only present on single-invoice reads and webhooks. */
export const invoiceLineSchema = looseObject({
  amount: z.number(),
  kind: z.enum([
    "subscription",
    "addon",
    "meter",
    "credit_overage",
    "one_time",
  ]),
  quantity: z.number(),
  tax: z.number(),
  tax_inclusive: z.boolean(),
  unit_amount: z.number(),
  addon_id: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
  period_end: isoDate().nullable().optional(),
  period_start: isoDate().nullable().optional(),
  pricing_caption: z.string().nullable().optional(),
  pricing_model: z.enum(["flat", "volume", "graduated"]).nullable().optional(),
  product_id: z.string().nullable().optional(),
  subscription_id: z.string().nullable().optional(),
  tax_rate: z.number().nullable().optional(),
});

const invoicePaymentSchema = looseObject({
  amount: z.number(),
  created_at: isoDate(),
  payment_id: z.string(),
  retry_attempt: z.number().nullable().optional(),
  status: intentStatusSchema.nullable().optional(),
});

const invoiceReminderSettingsSchema = z.discriminatedUnion("kind", [
  looseObject({
    kind: z.literal("snapshot"),
    offsets_minutes: z.array(z.number()),
    paused: z.boolean(),
    reminders_enabled: z.boolean(),
  }),
  looseObject({
    kind: z.literal("override"),
    offsets_minutes: z.array(z.number()).nullable().optional(),
    paused: z.boolean().nullable().optional(),
    reminders_enabled: z.boolean().nullable().optional(),
  }),
]);

/** The `data` of every `invoice.*` webhook (SDK `WebhookPayload.Invoice`). */
export const InvoiceSchema = looseObject({
  payload_type: z.literal("Invoice"),
  allowed_actions: z.array(z.string()),
  /** Smallest currency unit. Zero unless the invoice is open or past due. */
  amount_due: z.number(),
  amount_paid: z.number(),
  amount_refunded: z.number(),
  billing_mode: billingModeSchema,
  business_id: z.string(),
  created_at: isoDate(),
  /** Customer credits applied at finalise. Zero or less. */
  credits: z.number(),
  currency: z.string(),
  customer: invoiceCustomerSchema,
  discount_ids: z.array(z.string()),
  editable_fields: z.array(z.string()),
  frequency: invoiceFrequencySchema,
  invoice_id: z.string(),
  metadata: z.unknown(),
  refund_ids: z.array(z.string()),
  retry_count: z.number(),
  review_required: z.boolean(),
  /** Goes up by one on each change; use it to drop stale deliveries. */
  row_version: z.number(),
  status: invoiceStatusSchema,
  subscription_ids: z.array(z.string()),
  tags: z.array(
    z.enum(["refunded", "partially_refunded", "disputed", "payment_reversed"]),
  ),
  tax: z.number(),
  total_amount: z.number(),
  collection_method: collectionMethodSchema.nullable().optional(),
  due_at: isoDate().nullable().optional(),
  dunning_state: dunningStateSchema.nullable().optional(),
  finalized_at: isoDate().nullable().optional(),
  hosted_url: z.string().nullable().optional(),
  lines: z.array(invoiceLineSchema).nullable().optional(),
  memo: z.string().nullable().optional(),
  next_reminder_at: isoDate().nullable().optional(),
  next_retry_at: isoDate().nullable().optional(),
  payment_method_id: z.string().nullable().optional(),
  payment_terms_days: z.number().nullable().optional(),
  payments: z.array(invoicePaymentSchema).nullable().optional(),
  pdf_url: z.string().nullable().optional(),
  reminder_settings: invoiceReminderSettingsSchema.nullable().optional(),
  review_deadline: isoDate().nullable().optional(),
  sent_at: isoDate().nullable().optional(),
});

export type Payment = z.infer<typeof PaymentSchema>;
export type Subscription = z.infer<typeof SubscriptionSchema>;
export type Refund = z.infer<typeof RefundSchema>;
export type Dispute = z.infer<typeof DisputeSchema>;
export type LicenseKey = z.infer<typeof LicenseKeySchema>;
export type CreditLedgerEntry = z.infer<typeof CreditLedgerEntrySchema>;
export type CreditBalanceLow = z.infer<typeof CreditBalanceLowSchema>;
export type CreditAutoTopUp = z.infer<typeof CreditAutoTopUpSchema>;
export type CheckoutSessionBlocked = z.infer<
  typeof CheckoutSessionBlockedSchema
>;
export type CheckoutSession = z.infer<typeof CheckoutSessionSchema>;
export type Customer = z.infer<typeof CustomerSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type Discount = z.infer<typeof DiscountSchema>;
export type AbandonedCheckout = z.infer<typeof AbandonedCheckoutSchema>;
export type DunningAttempt = z.infer<typeof DunningAttemptSchema>;
export type EntitlementGrant = z.infer<typeof EntitlementGrantSchema>;
export type Payout = z.infer<typeof PayoutSchema>;
export type Invoice = z.infer<typeof InvoiceSchema>;
export type InvoiceLine = z.infer<typeof invoiceLineSchema>;
export type DiscountDetail = z.infer<typeof discountDetailSchema>;
