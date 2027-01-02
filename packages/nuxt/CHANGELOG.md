# Changelog

## 0.4.1

- Declares `dodopayments` and `@nuxt/kit`, which the module imports, as dependencies. Before, they were found only when the package manager hoisted them. In strict installs (for example pnpm with `hoist: false`) the module did not load, and in an app with its own older `dodopayments`, `customerPortalHandler` used that version.
- Requires `@dodopayments/core` `^1.2.0`: typed handlers for the `checkout_session.*`, `customer.*`, `product.*`, `discount.*`, `subscription.upcoming_resume`, `subscription.reactivated` and `credit.auto_top_up.*` webhook events, and the new checkout session options.
- The README lists every webhook event handler.

## 0.4.0

### Added

- Supports Nuxt 4. The `nuxt` peer dependency range is now `^3.13.1 || ^4` (previously `^3.13.1`), and `vue-router` is now `^4.5.1 || ^5` (previously `^4.5.1`), because Nuxt 4.4 and later ship with vue-router 5. Nuxt 3 apps keep working unchanged.
- The module declares `compatibility: { nuxt: "^3.13.1 || ^4.0.0" }`, so Nuxt warns when the module is installed in an unsupported version.
- Tests for the checkout, customer portal and webhook handlers, mounted on an h3 v1 app (the server layer that both Nuxt 3 and Nuxt 4 use through Nitro 2). Webhook tests sign requests with `standardwebhooks` and check that a valid signature returns 200, a bad or missing signature returns 401, and an unknown event type returns 200.
- The playground now targets Nuxt 4 and uses the Nuxt 4 `app/` directory layout. Its API routes use the handlers through the module's server auto-imports, as the README shows, and `npm test` builds it and checks the routes of the production server.

### Changed

- The webhook handler reads the `webhook-id`, `webhook-timestamp` and `webhook-signature` headers with h3's `getHeader` instead of copying every header from `event.node.req`. Signature verification only uses those three headers, so behaviour is unchanged.
- Module type declarations are generated against Nuxt 4.7.1 (previously 3.21.11).

### Notes on Nuxt 4

- Nuxt 4 still builds the server with Nitro 2 and h3 v1 by default, so the server handlers need no changes. The h3 APIs they use (`getQuery`, `readBody`, `readRawBody`, `getHeader`, `sendRedirect`, `createError`, `send`, `setResponseStatus`) are unchanged.
- `addServerImportsDir`, which the module uses to auto-import the handlers, works the same in Nuxt 4.

## 0.3.0

- Require `@dodopayments/core` `^1.0.0` (dodopayments SDK 2.66 parity): typed handlers for the `invoice.*`, `subscription.past_due` and `subscription.payment_method_inactive` webhook events, newer payload fields passed through to handlers, and the new checkout session options.

All notable changes to this project will be documented in this file.

## [0.2.12] - 2026-10-26

### Changed

- Module type declarations are regenerated against nuxt 3.21.11 (previously 3.17.7), following the dependency security updates in [#160](https://github.com/dodopayments/dodo-adapters/pull/160). Peer dependency ranges are unchanged.
- Requires `@dodopayments/core` `^0.3.16` (previously `^0.3.14`), so installs pick up the core release built with the dependency security updates in [#160](https://github.com/dodopayments/dodo-adapters/pull/160).

### Documentation

- The README now states that the customer portal handler does not authenticate the caller: it creates a portal session for whatever `customer_id` is in the query string. Mount it behind your app's own authentication and check that the signed-in user owns the requested `customer_id`.
