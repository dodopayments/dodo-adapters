# `@dodopayments/react-router`

A TypeScript library that exports handlers for Checkout, Customer Portal, and Webhook routes for easy integration with your [React Router 7](https://reactrouter.com) app in framework mode. Each handler is a ready-made `loader` or `action` for a resource route.

> **Coming from Remix 2?** Remix 2 became React Router 7. This package replaces `@dodopayments/remix` (now maintenance-only) for new projects. The handlers take the same options; instead of wrapping them, export them directly as `loader` / `action`.

> **AI Agent Integration Guide:** See the AI Agent Prompt section below for detailed instructions and guidance for AI assistants.

## Documentation

Detailed documentation can be found at [Dodo Payments documentation](https://docs.dodopayments.com)

## Installation

You can install this package via npm or any other package manager of your choice:

```bash
npm install @dodopayments/react-router
```

`react-router` (v7) and `zod` (v3.25+ or v4) are peer dependencies.

## Quick Start

All the examples below assume you're using React Router 7 in framework mode. Register each file as a route in `app/routes.ts`:

```typescript
// app/routes.ts
import { type RouteConfig, route } from "@react-router/dev/routes";

export default [
  route("api/checkout", "routes/api.checkout.ts"),
  route("api/checkout-session", "routes/api.checkout-session.ts"),
  route("api/customer-portal", "routes/api.customer-portal.ts"),
  route("api/webhook", "routes/api.webhook.ts"),
] satisfies RouteConfig;
```

These are resource routes: they export a `loader` and/or `action` and no default component.

### 1. Checkout

```typescript
// app/routes/api.checkout.ts
import { Checkout } from "@dodopayments/react-router";

// GET /api/checkout?productId=pdt_xxx -> { checkout_url }
export const loader = Checkout({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
  returnUrl: process.env.DODO_PAYMENTS_RETURN_URL,
  environment: "test_mode",
  type: "static",
});

// POST /api/checkout with a JSON body -> { checkout_url }
export const action = Checkout({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
  returnUrl: process.env.DODO_PAYMENTS_RETURN_URL,
  environment: "test_mode",
  type: "dynamic", // for dynamic checkout
});
```

```typescript
// app/routes/api.checkout-session.ts
import { Checkout } from "@dodopayments/react-router";

// POST /api/checkout-session with a checkout session payload -> { checkout_url }
export const action = Checkout({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
  returnUrl: process.env.DODO_PAYMENTS_RETURN_URL,
  environment: "test_mode",
  type: "session", // for checkout sessions
});
```

The handlers answer `{ "checkout_url": "..." }` as JSON and 400 with a message for invalid input. To redirect from a loader instead, read the URL and call `redirect` from `react-router`:

```typescript
import { redirect, type LoaderFunctionArgs } from "react-router";
import { Checkout } from "@dodopayments/react-router";

const checkout = Checkout({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
  type: "static",
});

export async function loader(args: LoaderFunctionArgs) {
  const response = await checkout(args);
  if (!response.ok) return response;
  const { checkout_url } = (await response.json()) as { checkout_url: string };
  return redirect(checkout_url);
}
```

#### Static checkout query parameters (GET)

- `productId` (required): Product identifier (e.g., `?productId=pdt_xxx`)
- `quantity` (optional): Quantity of the product
- Customer fields (optional): `fullName`, `firstName`, `lastName`, `email`, `country`, `addressLine`, `city`, `state`, `zipCode`
- Disable flags (optional, set to `true` to disable): `disableFullName`, `disableFirstName`, `disableLastName`, `disableEmail`, `disableCountry`, `disableAddressLine`, `disableCity`, `disableState`, `disableZipCode`
- Advanced controls (optional): `paymentCurrency`, `showCurrencySelector`, `paymentAmount`, `showDiscounts`
- Metadata (optional): any query parameter starting with `metadata_`

---

### 2. Customer Portal Route Handler

```typescript
// app/routes/api.customer-portal.ts
import { CustomerPortal } from "@dodopayments/react-router";

export const loader = CustomerPortal({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
  environment: "test_mode",
});
```

#### Query Parameters

- `customer_id` (required): The customer ID for the portal session (e.g., `?customer_id=cus_123`)
- `send_email` (optional, boolean): If set to `true`, sends an email to the customer with the portal link.

Returns 400 if `customer_id` is missing, and redirects (307) to the portal otherwise.

> **Security:** this handler does not authenticate the caller. It creates a portal session for whatever `customer_id` is in the query string, and that portal link gives access to the customer's subscriptions, payments and billing details. Only mount it behind your own authentication, and check that the signed-in user owns the requested `customer_id` before the handler runs.

For example, wrap it in your own loader:

```typescript
import type { LoaderFunctionArgs } from "react-router";
import { CustomerPortal } from "@dodopayments/react-router";
import { requireUser } from "~/auth.server";

const customerPortal = CustomerPortal({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
  environment: "test_mode",
});

export async function loader(args: LoaderFunctionArgs) {
  const user = await requireUser(args.request);
  const customerId = new URL(args.request.url).searchParams.get("customer_id");
  if (customerId !== user.dodoCustomerId) {
    return new Response("Forbidden", { status: 403 });
  }
  return customerPortal(args);
}
```

---

### 3. Webhook Route Handler

```typescript
// app/routes/api.webhook.ts
import { Webhooks } from "@dodopayments/react-router";

export const action = Webhooks({
  webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_SECRET!,
  onPayload: async (payload) => {
    // Handle Payload Here
    console.log(payload);
  },
  // ... other event handlers for granular control
});
```

- Only POST requests are supported. Other methods return 405.
- The signature is verified with `webhookKey`. Returns 401 if verification fails.
- The payload is validated with Zod. Returns 400 for invalid payloads.
- Returns 200 once your handlers finish. Errors thrown by your handlers propagate to React Router.
- Event types this version does not model yet are still delivered to `onPayload`.

---

## Prompt for LLM

See [`llm-prompt.txt`](./llm-prompt.txt) for a prompt that guides an AI assistant through integrating this adapter.
