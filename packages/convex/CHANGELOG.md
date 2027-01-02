# Changelog

## 0.3.1

- Built with `@dodopayments/core` 1.2.0, which this package bundles: typed handlers for the `checkout_session.*`, `customer.*`, `product.*`, `discount.*`, `subscription.upcoming_resume` and `subscription.reactivated` webhook events, and the new checkout session options. It also runs the handlers for `credit.auto_top_up.*` and `checkout_session.blocked`. The last release accepted these handlers but never called them, because it bundled core 1.0.0.
- The `checkout` action accepts `session_expires_in_minutes` and `customization.google_pay_button_style`.

## 0.3.0

- Require `@dodopayments/core` `^1.0.0` (dodopayments SDK 2.66 parity): typed handlers for the `invoice.*`, `subscription.past_due` and `subscription.payment_method_inactive` webhook events, newer payload fields passed through to handlers, and the new checkout session options.

All notable changes to this project will be documented in this file.

## [0.2.16] - 2026-10-26

### Changed

- The bundled `convex/server` code and generated component types are rebuilt from convex 1.47.0 (previously 1.35.1), following the dependency security updates in [#160](https://github.com/dodopayments/dodo-adapters/pull/160). The `convex` peer dependency range is unchanged.
- Declares `@dodopayments/core` `^0.3.16` (previously `^0.3.14`). This package bundles its own copy of core, now built from core 0.3.16, rather than loading the installed `@dodopayments/core`, so the declared version does not change the code it runs.
