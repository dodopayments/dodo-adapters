# Changelog

## 0.3.1

- Lower the `@tanstack/react-start` dependency floor back to `^1.129.8` (0.3.0 declared `^1.170.1`, raised by a Dependabot range bump in #196 with no code change). The adapter does not import `@tanstack/react-start`, and apps on an earlier 1.x release no longer get a second copy of it installed. No code change.

## 0.3.0

- Require `@dodopayments/core` `^1.0.0` (dodopayments SDK 2.66 parity): typed handlers for the `invoice.*`, `subscription.past_due` and `subscription.payment_method_inactive` webhook events, newer payload fields passed through to handlers, and the new checkout session options.

All notable changes to this project will be documented in this file.

## [0.2.11] - 2026-10-26

### Changed

- Raises the declared `@dodopayments/core` dependency to `^0.3.16` (previously `^0.3.14`). This package bundles its own copy of core rather than loading the installed one, so this has no effect at runtime. The built code is functionally unchanged from 0.2.10: the only difference is the name of an internal bundler helper.

### Documentation

- The README now states that the customer portal handler does not authenticate the caller: it creates a portal session for whatever `customer_id` is in the query string. Mount it behind your app's own authentication and check that the signed-in user owns the requested `customer_id`.
