# Changelog

All notable changes to this project will be documented in this file.

## 0.1.1

- Built with `@dodopayments/core` 1.2.0 and `dodopayments` 2.74.0, which this package bundles: typed handlers for the `checkout_session.*`, `customer.*`, `product.*`, `discount.*`, `subscription.upcoming_resume` and `subscription.reactivated` webhook events, and the new checkout session options.

## [0.1.0] - 2026-12-18

### Added

- First release of `@dodopayments/react-router`, the Dodo Payments adapter for React Router 7 in framework mode. It succeeds `@dodopayments/remix` (Remix 2 became React Router 7).
- `Checkout`: a loader/action that builds static (GET query string), dynamic (POST `type: "dynamic"`) and checkout session (POST `type: "session"`) checkout URLs and answers `{ checkout_url }` as JSON.
- `CustomerPortal`: a loader that redirects (307) to a customer portal session for the `customer_id` query parameter. It does not authenticate the caller.
- `Webhooks`: an action that verifies the Standard Webhooks signature and dispatches to your event handlers. Answers 405 for non-POST requests, 401 for a bad signature, 400 for an invalid body and 200 once the handlers finish.
- Handlers take React Router's `LoaderFunctionArgs` / `ActionFunctionArgs` (or the generated `Route.LoaderArgs` / `Route.ActionArgs`), so they can be exported directly as `loader` / `action`.
