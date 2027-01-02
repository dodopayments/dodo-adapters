# Changelog

## 0.4.1

- Built with `@dodopayments/core` 1.2.0 and `dodopayments` 2.74.0, which this package bundles: typed handlers for the `checkout_session.*`, `customer.*`, `product.*`, `discount.*`, `subscription.upcoming_resume` and `subscription.reactivated` webhook events, and the new checkout session options. It also runs the handlers for `credit.auto_top_up.*` and `checkout_session.blocked`. The last release accepted these handlers but never called them, because it bundled core 1.0.0.

## 0.4.0

### Added

- Supports Hono 5. The `hono` peer dependency range is now `^4.8.9 || ^5` (previously `^4.8.9`), so Hono 4 apps keep working unchanged.
- Tests for the checkout, customer portal and webhook handlers, run against both Hono 5 and Hono 4 through `app.request()`. Webhook tests sign requests with `standardwebhooks` and check that a valid signature returns 200, a bad or missing signature returns 401, and an unknown event type returns 200. Type checks also run against both majors.

### Changed

- The checkout handler reads the POST body as `unknown` instead of `any`, matching Hono 5, where `c.req.json()` returns `Promise<unknown>`. The body is still validated with the same zod schemas, so behaviour is unchanged.

### Notes on Hono 5

- None of the Hono 5 breaking changes affect the APIs these handlers use (`c.req.query()`, `c.req.header()`, `c.req.text()`, `c.req.json()`, `c.text()`, `c.json()`, `c.redirect()`). `c.redirect()` still defaults to 302, so the customer portal handler responds the same way on both majors.
- Hono 5 is ESM-only and requires Node.js 22.12 or later. Those requirements come from Hono itself; this package's own build (ESM and CommonJS) is unchanged and only imports types from `hono`.

## 0.3.0

- Require `@dodopayments/core` `^1.0.0` (dodopayments SDK 2.66 parity): typed handlers for the `invoice.*`, `subscription.past_due` and `subscription.payment_method_inactive` webhook events, newer payload fields passed through to handlers, and the new checkout session options.

All notable changes to this project will be documented in this file.

## [0.2.11] - 2026-10-26

### Changed

- Raises the declared `@dodopayments/core` dependency to `^0.3.16` (previously `^0.3.14`). This package bundles its own copy of core rather than loading the installed one, so this has no effect at runtime. The built code is functionally unchanged from 0.2.10: the only difference is the name of an internal bundler helper.

### Documentation

- The README now states that the customer portal handler does not authenticate the caller: it creates a portal session for whatever `customer_id` is in the query string. Mount it behind your app's own authentication and check that the signed-in user owns the requested `customer_id`.
