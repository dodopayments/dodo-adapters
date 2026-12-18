// Shared webhook fixtures for the core tests and the per-adapter webhook
// contract tests. Plain data only, so any package can import it.
//
// Every entity carries `future_field`, a key no schema models, to prove that
// unknown fields survive parsing and reach the handlers.

export const FIXTURE_TIMESTAMP = "2026-12-01T00:00:00.000Z";

const billing = {
  city: null,
  country: "US",
  state: null,
  street: null,
  zipcode: "94107",
};

const customer = {
  customer_id: "cus_1",
  email: "ada@example.com",
  name: "Ada",
};

export const subscriptionData = {
  payload_type: "Subscription",
  addons: [],
  billing,
  brand_id: "brand_1",
  cancel_at_next_billing_date: false,
  created_at: FIXTURE_TIMESTAMP,
  credit_entitlement_cart: [],
  currency: "USD",
  customer,
  metadata: {},
  meter_credit_entitlement_cart: [],
  meters: [],
  next_billing_date: FIXTURE_TIMESTAMP,
  on_demand: false,
  payment_frequency_count: 1,
  payment_frequency_interval: "Month",
  previous_billing_date: FIXTURE_TIMESTAMP,
  product_id: "prod_1",
  quantity: 1,
  recurring_pre_tax_amount: 1000,
  status: "active",
  subscription_id: "sub_1",
  subscription_period_count: 1,
  subscription_period_interval: "Month",
  tax_inclusive: false,
  trial_period_days: 0,
  billing_mode: "invoice_led",
  collection_method: "manual",
  payment_terms_days: 30,
  has_payment_method: false,
  cancelled_by: { actor_type: "merchant_user", email: "ops@example.com" },
  future_field: "kept",
} as const;

export const paymentData = {
  payload_type: "Payment",
  billing,
  brand_id: "brand_1",
  business_id: "bus_1",
  created_at: FIXTURE_TIMESTAMP,
  currency: "USD",
  customer,
  digital_products_delivered: false,
  disputes: [],
  is_update_payment_method: false,
  metadata: {},
  payment_id: "pay_1",
  payment_provider: "dodo",
  refunds: [],
  retry_attempt: 0,
  settlement_amount: 1000,
  settlement_currency: "USD",
  total_amount: 1000,
  accepted_policies: [{ brand_id: "brand_1", terms_of_service: "https://t" }],
  charge_type: "renewal",
  includes_usage: false,
  is_multi_subscription: true,
  service_periods: [
    {
      ends_at: FIXTURE_TIMESTAMP,
      proration_factor: "1",
      starts_at: FIXTURE_TIMESTAMP,
      subscription_id: "sub_1",
    },
  ],
  subscription_ids: ["sub_1", "sub_2"],
  terms_accepted: true,
  terms_accepted_at: FIXTURE_TIMESTAMP,
  three_ds_flow: "frictionless",
  three_ds_status: "authenticated",
  three_ds_version: "2.2.0",
  card_exp_month: "12",
  card_exp_year: "2030",
  future_field: "kept",
} as const;

export const invoiceData = {
  payload_type: "Invoice",
  allowed_actions: ["void", "mark_uncollectable"],
  amount_due: 0,
  amount_paid: 1000,
  amount_refunded: 0,
  billing_mode: "invoice_led",
  business_id: "bus_1",
  created_at: FIXTURE_TIMESTAMP,
  credits: 0,
  currency: "USD",
  customer: {
    billing_address: { country: "US" },
    cc_emails: [],
    customer_id: "cus_1",
    email: "ada@example.com",
  },
  discount_ids: [],
  editable_fields: [],
  frequency: { type: "recurring", count: 1, interval: "Month" },
  invoice_id: "inv_1",
  metadata: {},
  refund_ids: [],
  retry_count: 0,
  review_required: false,
  row_version: 3,
  status: "paid",
  subscription_ids: ["sub_1"],
  tags: [],
  tax: 0,
  total_amount: 1000,
  collection_method: "manual",
  due_at: FIXTURE_TIMESTAMP,
  lines: [
    {
      amount: 1000,
      kind: "subscription",
      quantity: 1,
      tax: 0,
      tax_inclusive: false,
      unit_amount: 1000,
      period_start: FIXTURE_TIMESTAMP,
      period_end: FIXTURE_TIMESTAMP,
    },
  ],
  reminder_settings: {
    kind: "snapshot",
    offsets_minutes: [-1440],
    paused: false,
    reminders_enabled: true,
  },
  future_field: "kept",
} as const;

/** Wraps `data` in the webhook envelope the API delivers. */
export const webhookEvent = <TType extends string, TData>(
  type: TType,
  data: TData,
) => ({
  business_id: "bus_1",
  type,
  timestamp: FIXTURE_TIMESTAMP,
  data,
  future_envelope_field: "kept",
});
