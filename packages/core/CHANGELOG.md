# Changelog

All notable changes to this project will be documented in this file.

## 1.2.0

- Require `dodopayments` `^2.74.0`.
- Typed handlers and payload schemas for 12 webhook events. Before, these events only reached `onPayload`.

  | Event                          | Handler                        | `data` schema           |
  | ------------------------------ | ------------------------------ | ----------------------- |
  | `subscription.upcoming_resume` | `onSubscriptionUpcomingResume` | `SubscriptionSchema`    |
  | `subscription.reactivated`     | `onSubscriptionReactivated`    | `SubscriptionSchema`    |
  | `checkout_session.created`     | `onCheckoutSessionCreated`     | `CheckoutSessionSchema` |
  | `checkout_session.updated`     | `onCheckoutSessionUpdated`     | `CheckoutSessionSchema` |
  | `checkout_session.expired`     | `onCheckoutSessionExpired`     | `CheckoutSessionSchema` |
  | `customer.created`             | `onCustomerCreated`            | `CustomerSchema`        |
  | `customer.updated`             | `onCustomerUpdated`            | `CustomerSchema`        |
  | `product.created`              | `onProductCreated`             | `ProductSchema`         |
  | `product.updated`              | `onProductUpdated`             | `ProductSchema`         |
  | `discount.created`             | `onDiscountCreated`            | `DiscountSchema`        |
  | `discount.updated`             | `onDiscountUpdated`            | `DiscountSchema`        |
  | `discount.deleted`             | `onDiscountDeleted`            | `DiscountSchema`        |

- New optional fields on webhook entities. The timestamps among them now arrive as `Date`, like the other timestamps; before, they passed through as strings.
  - Subscription: `pause_at_next_billing_date`, `resumes_at`, `trial_type`, `trial_start`, `trial_end`, `credit_entitlement_cart[].expires_at_renewal`
  - Dispute: `fee`, `network`, `network_reason_code`, `reason_title`, `draft_updated_at`
  - Payment: `settlement_fee`, `disputes[].fee`
  - Refund: `fee`
- Checkout session options: `session_expires_in_minutes`, `customization.google_pay_button_style`, and the payment method types `rabbit_line_pay`, `payu`, `mybank`, `skrill` and `spei`.

## 1.1.0

- Require `dodopayments` `^2.67.0` (spec synced to prod 1.128.8).
- Typed handlers for `credit.auto_top_up.succeeded` (`onCreditAutoTopUpSucceeded`), `credit.auto_top_up.failed` (`onCreditAutoTopUpFailed`) and `checkout_session.blocked` (`onCheckoutSessionBlocked`), with `CreditAutoTopUpSchema` and `CheckoutSessionBlockedSchema`.

## [1.0.0] - 2026-12-18

Core is now built on `dodopayments` `^2.66.0` (previously `^2.46.0`) and its webhook and checkout schemas match that SDK.

### Stability and versioning

From 1.0.0, `@dodopayments/core` follows semantic versioning for its public entry points: `@dodopayments/core`, `@dodopayments/core/checkout`, `@dodopayments/core/webhook` and `@dodopayments/core/schemas`, and the names they export.

- **Patch**: bug fixes that do not change exported names or types.
- **Minor**: new webhook events and handlers, new optional fields on entity and checkout schemas, new exports.
- **Major**: removing or renaming an export, removing a handler, making an optional field required, or narrowing an accepted input.
- Anything under `dist/` that is not reachable from those four entry points (for example the vendored Standard Webhooks code) is internal and can change in any release.
- Following a newer `dodopayments` SDK is at least a minor release; `src/sdk-parity.test.ts` fails CI when the SDK adds an event, entity field kind or checkout option that core does not model yet.

### Added

- Webhook events from `dodopayments` 2.66, each with a payload schema, a `KNOWN_WEBHOOK_EVENT_TYPES` entry and a typed handler (W1):

  | Event                                  | Handler                               |
  | -------------------------------------- | ------------------------------------- |
  | `invoice.finalized`                    | `onInvoiceFinalized`                  |
  | `invoice.sent`                         | `onInvoiceSent`                       |
  | `invoice.paid`                         | `onInvoicePaid`                       |
  | `invoice.payment_failed`               | `onInvoicePaymentFailed`              |
  | `invoice.past_due`                     | `onInvoicePastDue`                    |
  | `invoice.reopened`                     | `onInvoiceReopened`                   |
  | `invoice.voided`                       | `onInvoiceVoided`                     |
  | `invoice.marked_uncollectable`         | `onInvoiceMarkedUncollectable`        |
  | `subscription.past_due`                | `onSubscriptionPastDue`               |
  | `subscription.payment_method_inactive` | `onSubscriptionPaymentMethodInactive` |

  Before 1.0.0 these events parsed as unknown events and only reached `onPayload`. New exports: `InvoiceSchema`, the `Invoice*PayloadSchema` / `SubscriptionPastDuePayloadSchema` / `SubscriptionPaymentMethodInactivePayloadSchema` schemas, and the `Invoice`, `InvoiceLine` and `KnownWebhookEventType` types.

- `KNOWN_WEBHOOK_EVENT_TYPES`, `isKnownWebhookEventType()` and `WEBHOOK_EVENT_HANDLER_NAMES` (event type to handler name) are exported.
- `verifyWebhookPayload` throws `WebhookSignatureError` for a bad signature and `WebhookPayloadError` for a correctly signed body that is not JSON or fails its schema, so callers can answer 401 and 400 respectively. Both extend `Error`, so existing `catch (e) { if (e instanceof Error) ... }` code is unaffected.
- Entity fields from the SDK (W2), parsed with the SDK's types:
  - Payment: `accepted_policies`, `card_exp_month`, `card_exp_year`, `charge_type`, `includes_usage`, `is_multi_subscription`, `service_periods`, `subscription_ids`, `terms_accepted`, `terms_accepted_at`, `three_ds_flow`, `three_ds_status`, `three_ds_version`
  - Subscription: `billing_mode`, `cancelled_by`, `collection_method`, `has_payment_method`, `past_due_ends_at`, `payment_id`, `payment_terms_days`
  - Refund: `is_refunded_by_ethoca`, `network_reference`, `network_reference_type`, `network_reference_updated_at`
  - Dispute: `respond_by`, `accepted_policies`, `terms_accepted_at`
  - Payout: `payload_type`

  Fields the SDK marks required are optional in core, so a delivery that predates the field still parses.

- Checkout session options (W3): `feature_flags.require_cardholder_name`, `require_tax_id`, `require_terms_acceptance`, `single_page`; `customization.checkout_variant` (`standard` | `express`), `payment_method_layout` (`accordion` | `tabs` | `null`), `show_inline_discount_input`, `show_non_express_payment_methods`; `product_cart[].addons[].min_quantity` / `max_quantity`; payment method types `splitit` and `stripe_link`.

### Changed

- Every webhook entity schema and event envelope is `.passthrough()`: fields the API adds after this release reach handlers instead of being stripped (W2). Inferred types gain an index signature (`[k: string]: unknown`).
- `checkoutSessionPayloadSchema` models every `CheckoutSessionCreateParams` field of SDK 2.66 (pinned by `sdk-parity.test.ts`). Request schemas keep stripping unknown keys, so browser-supplied extras are never forwarded to the API (W3).
- `createCheckoutSession` builds a typed `DodoPayments.CheckoutSessionCreateParams` instead of casting the payload to `any`.
- `subscriptionStatusSchema` accepts `past_due`, `DunningAttempt.trigger_state` accepts `past_due`, and `discountTypeSchema` accepts `flat`. Before, webhooks carrying these values failed validation with a 400.
- Payment and subscription `billing.city`, `state`, `street` and `zipcode` are optional as well as nullable, matching the SDK.
- Published declarations reference the entity schemas instead of inlining them per event: `dist/schemas/webhook.d.ts` drops from 1.3 MB to 25 KB (the entity types now live in `dist/schemas/entities.d.ts`, about 190 KB), and the unpacked `dist` from 3.9 MB to about 2.1 MB.

### Deprecated

- `sunbit` in `paymentMethodTypeSchema`. It is not in the API's payment method types (`dodopayments` 2.66), so the API already rejected it; it stays in the enum so existing code compiles, and `createCheckoutSession` now rejects it with a descriptive error before calling the API.

### SDK behaviour since 2.46 (W4)

No code changes are needed for these, but they change what reaches the API:

- **2.54.2**: the SDK uses zod 4 internally. Core keeps importing `zod/v3`; the `zod` peer range (`^3.25.0 || ^4.0.0`) is unchanged.
- **2.64**: the SDK sends an `X-Idempotency-Key` header on every non-GET request, so each `createCheckoutSession` / customer portal call is idempotent per call (SDK retries do not create duplicate sessions).
- **2.65**: array list filters are sent as repeated query keys (`?status=a&status=b`).

## [0.3.16] - 2026-10-26

### Fixed

- Test files are no longer included in the published package. The build previously compiled `*.test.ts` files into `dist`, bundling Vitest internals and `magic-string` alongside them, which made the unpacked `dist` about 12 MB. It is now about 3.9 MB. The public entry points (`.`, `./checkout`, `./webhook`, `./schemas`) and their exports are unchanged.
