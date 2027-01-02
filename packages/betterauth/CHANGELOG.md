# Changelog

## 1.7.1

- Requires `@dodopayments/core` `^1.2.0`: typed handlers for the `checkout_session.*`, `customer.*`, `product.*`, `discount.*`, `subscription.upcoming_resume`, `subscription.reactivated` and `credit.auto_top_up.*` webhook events, and the new checkout session options.
- The README lists every webhook event handler.

## 1.7.0

- Require `@dodopayments/core` `^1.0.0` (dodopayments SDK 2.66 parity): typed handlers for the `invoice.*`, `subscription.past_due` and `subscription.payment_method_inactive` webhook events, newer payload fields passed through to handlers, and the new checkout session options.
- Raise the `better-auth` peer floor to `^1.7.7` (CVE-2026-114607).

All notable changes to this project will be documented in this file.

## [1.6.7] - 2026-10-26

### Changed

- Type declarations are regenerated against better-auth 1.6.33 (previously built against 1.4.6), following the dependency security updates in [#160](https://github.com/dodopayments/dodo-adapters/pull/160). The `better-auth` peer dependency range (`^1.4.0`) is unchanged.
- Requires `@dodopayments/core` `^0.3.16` (previously `^0.3.14`), so installs pick up the core release built with the dependency security updates in [#160](https://github.com/dodopayments/dodo-adapters/pull/160).

## [1.6.3] - 2026-05-18

### Added

- Added `@dodopayments/better-auth/client` subpath export so client-only code can import `dodopaymentsClient` without pulling in server-side dependencies.

## [1.6.0] - 2026-04-17

### Added

- Added `getCustomerParams` option to `DodoPaymentsOptions`. Pass a function that receives the BetterAuth `User` and returns `{ metadata, phone_number }` to attach extra fields to DodoPayments customer records on creation and update.

## [1.5.0] - 2026-03-27

### Added

- Added `dodoCustomerId` field to the better-auth user schema. The DodoPayments customer ID is now stored on the user record and read from the session on every request, eliminating repeated API calls on every portal and usage endpoint. A database migration is required to enable this optimization.

## [1.4.2] - 2025-12-12

### Fixed

- Fixed Next.js 16+ Turbopack build error by vendoring standardwebhooks package logic into @dodopayments/core

## [1.4.1] - 2025-12-11

### Fixed

- make type changes so the package builds with better-auth@1.4.6 or higher

## [1.4.0] - 2025-11-21

### Added

- Exposed the new `usage` plugin for ingesting and listing DodoPayments usage events via BetterAuth endpoints.

## [1.3.5] - 2025-11-15

### Fixed

- Do not bundle node_modules to avoid CJS bundling issues in dependent projects

## [1.3.4] - 2025-10-31

### Fixed

- Fix: switch to tsup from rollup in order to fix ESM bundling issue in dependent projects

## [1.3.2] - 2025-10-30

### Fixed

- Added 'dodo' prefix to object keys for plugins to avoid conflicts with other payment-related plugins

## [1.3.1] - 2025-10-28

### Fixed

- Added compatibility for zod v3 and v4

## [1.3.0] - 2025-10-25

### Added

- Added support for checkout sessions, deprecating the existing `checkout` method.

## [1.1.3] - 2025-09-22

### Added

- Export relevant types for use outside the adapter.

## [1.1.2] - 2025-09-01

### Fixed

- Use named exports for plugins instead of glob exports which caused issues with certain bundlers.

## [1.1.1] - 2025-07-27

### Fixed

- Specify missing `product_id` parameter for subscription checkouts.

## [1.1.0] - 2025-07-27

### Chore

- Explicitly specify `@dodopayments/core` version.

## [1.0.2] - 2025-07-27

### Fixed

- Build using `tsc` and disable CJS compilation.

## [1.0.0] - 2025-07-26

### Breaking

- Add `dodopayments` prefix to all endpoints and routes to avoid conflicts with other payment-related plugins.

## [0.1.1] - 2025-07-18

### Docs

- Improve README and documentation.

## [0.1.0] - 2025-07-18

### Added

- Initial release of the BetterAuth adapter.
