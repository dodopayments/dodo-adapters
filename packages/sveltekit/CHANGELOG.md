# Changelog

## 0.4.1

- Built with `@dodopayments/core` 1.2.0 and `dodopayments` 2.74.0, which this package bundles: typed handlers for the `checkout_session.*`, `customer.*`, `product.*`, `discount.*`, `subscription.upcoming_resume` and `subscription.reactivated` webhook events, and the new checkout session options. It also runs the handlers for `credit.auto_top_up.*` and `checkout_session.blocked`. The last release accepted these handlers but never called them, because it bundled core 1.0.0.

## 0.4.0

### Added

- Supports SvelteKit 3. The `@sveltejs/kit` peer dependency range is now `^2.20.3 || ^3` (previously `^2.20.3`), so SvelteKit 2 apps keep working unchanged.
- Tests for the checkout, customer portal and webhook handlers, run against SvelteKit 3. Webhook tests sign requests with `standardwebhooks` and check that a valid signature returns 200, a bad or missing signature returns 401, and an unknown event type returns 200. The sources and tests are type-checked against both SvelteKit 3 and SvelteKit 2.

### Fixed

- Checkout and customer portal errors now reach the client with their intended status code. The handlers used to `throw error(400, ...)` with a copy of `error()` bundled into this package. SvelteKit recognises a thrown `HttpError` with `instanceof` against its own class, so it treated the bundled one as an unexpected error and responded with a 500 "Internal Error" instead of the 400. The handlers now return a plain-text `Response` with the status (400 for invalid input, 500 when the portal session cannot be created) and the same message as before. Because nothing is thrown, these errors no longer go through your `handleError` hook.

### Changed

- The package no longer bundles any code from `@sveltejs/kit`; it only imports its types. Previously the bundle carried a copy of the kit's error classes, and with SvelteKit 3 it would also have pulled in the kit's server request store and telemetry code.

### Notes on SvelteKit 3

- The SvelteKit 3 changes that touch endpoint code (`error()` taking a string message, `redirect()` needing an `external` option for other origins, `RequestEvent` properties becoming `readonly`, every thrown error going through `handleError`) do not affect these handlers. The customer portal handler already redirects by returning a 302 `Response`, so the new `redirect()` origin check does not apply.
- SvelteKit 3 itself requires Node.js 22.17 or later, Svelte 5.57.1 or later, Vite 8 and TypeScript 6 or later.

## 0.3.0

- Require `@dodopayments/core` `^1.0.0` (dodopayments SDK 2.66 parity): typed handlers for the `invoice.*`, `subscription.past_due` and `subscription.payment_method_inactive` webhook events, newer payload fields passed through to handlers, and the new checkout session options.

All notable changes to this project will be documented in this file.

## [0.2.11] - 2026-10-26

### Changed

- Declares `@dodopayments/core` `^0.3.16` (previously `^0.3.14`). This package bundles its own copy of core, now built from core 0.3.16, rather than loading the installed `@dodopayments/core`, so the declared version does not change the code it runs.

### Security

- The `@sveltejs/kit` code bundled into this package is rebuilt from @sveltejs/kit 2.70.3 (previously 2.25.1), which includes upstream security fixes, following the dependency security updates in [#160](https://github.com/dodopayments/dodo-adapters/pull/160). The `@sveltejs/kit` peer dependency range is unchanged.

### Documentation

- The README now states that the customer portal handler does not authenticate the caller: it creates a portal session for whatever `customer_id` is in the query string. Mount it behind your app's own authentication and check that the signed-in user owns the requested `customer_id`.
