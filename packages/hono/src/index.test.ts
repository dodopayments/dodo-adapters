import { Context, Hono } from "hono";
import { Webhook as StandardWebhook } from "standardwebhooks";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  inject,
  it,
  vi,
} from "vitest";
import { Checkout, CustomerPortal, Webhooks } from "./index";

// The same tests run against Hono 5 and Hono 4: vitest.config.ts maps "hono"
// to the v4 install for the "hono-4" project.
declare module "vitest" {
  export interface ProvidedContext {
    honoMajor: number;
  }
}

it("runs against the Hono major the project is configured for", () => {
  // Hono 5 defines the Context response helpers as prototype getters; Hono 4
  // assigns them per instance. This guards the alias in vitest.config.ts.
  const textIsPrototypeGetter =
    Object.getOwnPropertyDescriptor(Context.prototype, "text")?.get !==
    undefined;
  expect(textIsPrototypeGetter).toBe(inject("honoMajor") >= 5);
});

// base64 of "test-webhook-secret"
const WEBHOOK_SECRET = "whsec_dGVzdC13ZWJob29rLXNlY3JldA==";

type FetchCall = { url: string; method: string; body: string | undefined };

// The Dodo Payments SDK reads the global fetch when a client is constructed,
// so stubbing it lets the handlers run end to end without network access.
const stubDodoApi = (responses: Record<string, unknown>) => {
  const calls: FetchCall[] = [];
  const fetchMock = vi.fn(
    async (input: string | URL | Request, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      const body = typeof init?.body === "string" ? init.body : undefined;
      calls.push({ url, method, body });
      const { pathname } = new URL(url);
      const match = Object.keys(responses).find(
        (key) => key === `${method} ${pathname}`,
      );
      if (!match) {
        return Response.json({ message: "not found" }, { status: 404 });
      }
      return Response.json(responses[match]);
    },
  );
  vi.stubGlobal("fetch", fetchMock);
  return calls;
};

const signedRequest = (
  payload: string,
  secret = WEBHOOK_SECRET,
): RequestInit => {
  const id = "msg_test_123";
  const timestamp = new Date();
  const signature = new StandardWebhook(secret).sign(id, timestamp, payload);
  return {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "webhook-id": id,
      "webhook-timestamp": Math.floor(timestamp.getTime() / 1000).toString(),
      "webhook-signature": signature,
    },
    body: payload,
  };
};

const licenseKeyCreated = JSON.stringify({
  business_id: "bus_123",
  type: "license_key.created",
  timestamp: "2026-01-01T00:00:00Z",
  data: {
    payload_type: "LicenseKey",
    id: "lic_123",
    brand_id: "brand_123",
    business_id: "bus_123",
    created_at: "2026-01-01T00:00:00Z",
    customer_id: "cus_123",
    instances_count: 0,
    key: "KEY-123",
    product_id: "prod_123",
    source: "auto",
    status: "active",
  },
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Webhooks", () => {
  const onPayload = vi.fn(async () => {});
  const onLicenseKeyCreated = vi.fn(async () => {});
  let app: Hono;

  beforeEach(() => {
    onPayload.mockClear();
    onLicenseKeyCreated.mockClear();
    app = new Hono();
    app.post(
      "/webhook",
      Webhooks({
        webhookKey: WEBHOOK_SECRET,
        onPayload,
        onLicenseKeyCreated,
      }),
    );
  });

  it("returns 200 and runs the handlers for a valid signature", async () => {
    const res = await app.request("/webhook", signedRequest(licenseKeyCreated));

    expect(res.status).toBe(200);
    expect(onPayload).toHaveBeenCalledTimes(1);
    expect(onLicenseKeyCreated).toHaveBeenCalledTimes(1);
  });

  it("returns 401 for a bad signature", async () => {
    // base64 of "some-other-secret"
    const otherSecret = "whsec_c29tZS1vdGhlci1zZWNyZXQ=";
    const res = await app.request(
      "/webhook",
      signedRequest(licenseKeyCreated, otherSecret),
    );

    expect(res.status).toBe(401);
    expect(onPayload).not.toHaveBeenCalled();
  });

  it("returns 401 when the signature headers are missing", async () => {
    const res = await app.request("/webhook", {
      method: "POST",
      body: licenseKeyCreated,
    });

    expect(res.status).toBe(401);
    expect(onPayload).not.toHaveBeenCalled();
  });

  it("returns 200 for an unknown event type and passes it to onPayload", async () => {
    const unknownEvent = JSON.stringify({
      business_id: "bus_123",
      type: "some.future_event",
      timestamp: "2026-01-01T00:00:00Z",
      data: { foo: "bar" },
    });
    const res = await app.request("/webhook", signedRequest(unknownEvent));

    expect(res.status).toBe(200);
    expect(onPayload).toHaveBeenCalledTimes(1);
    expect(onLicenseKeyCreated).not.toHaveBeenCalled();
  });

  it("returns 400 for a signed payload that fails schema validation", async () => {
    const res = await app.request(
      "/webhook",
      signedRequest(JSON.stringify({ type: "payment.succeeded" })),
    );

    expect(res.status).toBe(400);
    expect(onPayload).not.toHaveBeenCalled();
  });

  it("returns 405 for a non-POST request", async () => {
    const getApp = new Hono();
    getApp.all("/webhook", Webhooks({ webhookKey: WEBHOOK_SECRET }));
    const res = await getApp.request("/webhook");

    expect(res.status).toBe(405);
  });
});

describe("Checkout", () => {
  it("returns a static checkout URL for GET with a productId", async () => {
    const calls = stubDodoApi({
      "GET /products/prod_123": { product_id: "prod_123" },
    });
    const app = new Hono();
    app.get(
      "/checkout",
      Checkout({
        bearerToken: "test_key",
        environment: "test_mode",
        returnUrl: "https://example.com/success",
      }),
    );

    const res = await app.request("/checkout?productId=prod_123&quantity=2");

    expect(res.status).toBe(200);
    const json: { checkout_url: string } = await res.json();
    const url = new URL(json.checkout_url);
    expect(url.origin).toBe("https://test.checkout.dodopayments.com");
    expect(url.pathname).toBe("/buy/prod_123");
    expect(url.searchParams.get("quantity")).toBe("2");
    expect(url.searchParams.get("redirect_url")).toBe(
      "https://example.com/success",
    );
    expect(calls).toHaveLength(1);
  });

  it("returns 400 for GET without a productId", async () => {
    const app = new Hono();
    app.get(
      "/checkout",
      Checkout({ bearerToken: "test_key", environment: "test_mode" }),
    );

    const res = await app.request("/checkout");

    expect(res.status).toBe(400);
    expect(await res.text()).toBe("Please provide productId query parameter");
  });

  it("creates a checkout session for POST with a session payload", async () => {
    const calls = stubDodoApi({
      "POST /checkouts": {
        session_id: "cks_123",
        checkout_url: "https://test.checkout.dodopayments.com/session/cks_123",
      },
    });
    const app = new Hono();
    app.post(
      "/checkout",
      Checkout({
        bearerToken: "test_key",
        environment: "test_mode",
        type: "session",
      }),
    );

    const res = await app.request("/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        product_cart: [{ product_id: "prod_123", quantity: 1 }],
      }),
    });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      checkout_url: "https://test.checkout.dodopayments.com/session/cks_123",
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.method).toBe("POST");
  });

  it("returns 400 for POST with an invalid JSON body", async () => {
    const app = new Hono();
    app.post(
      "/checkout",
      Checkout({
        bearerToken: "test_key",
        environment: "test_mode",
        type: "session",
      }),
    );

    const res = await app.request("/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{not json",
    });

    expect(res.status).toBe(400);
    expect(await res.text()).toBe("Invalid JSON body");
  });
});

describe("CustomerPortal", () => {
  it("redirects to the customer portal session link", async () => {
    const calls = stubDodoApi({
      "POST /customers/cus_123/customer-portal/session": {
        link: "https://test.customer.dodopayments.com/session/abc",
      },
    });
    const app = new Hono();
    app.get(
      "/customer-portal",
      CustomerPortal({ bearerToken: "test_key", environment: "test_mode" }),
    );

    const res = await app.request(
      "/customer-portal?customer_id=cus_123&send_email=true",
    );

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(
      "https://test.customer.dodopayments.com/session/abc",
    );
    expect(calls).toHaveLength(1);
    expect(new URL(calls[0]?.url ?? "").searchParams.get("send_email")).toBe(
      "true",
    );
  });

  it("returns 400 without a customer_id", async () => {
    const app = new Hono();
    app.get(
      "/customer-portal",
      CustomerPortal({ bearerToken: "test_key", environment: "test_mode" }),
    );

    const res = await app.request("/customer-portal");

    expect(res.status).toBe(400);
  });
});
