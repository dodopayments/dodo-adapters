import { VERSION, type RequestEvent, type RequestHandler } from "@sveltejs/kit";
import { Webhook as StandardWebhook } from "standardwebhooks";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkout, CustomerPortal, Webhooks } from "./index";

// base64 of "test-webhook-secret"
const WEBHOOK_SECRET = "whsec_dGVzdC13ZWJob29rLXNlY3JldA==";

// The handlers only read `url` and `request`, which is all a test needs to
// provide. RequestEvent is assignable to this Pick, so the assertion is checked.
const eventFor = (request: Request): RequestEvent => {
  const event: Pick<RequestEvent, "url" | "request"> = {
    url: new URL(request.url),
    request,
  };
  return event as RequestEvent;
};

const call = async (handler: RequestHandler, request: Request) =>
  handler(eventFor(request));

type FetchCall = { url: string; method: string };

// The Dodo Payments SDK reads the global fetch when a client is constructed,
// so stubbing it lets the handlers run end to end without network access.
const stubDodoApi = (responses: Record<string, unknown>) => {
  const calls: FetchCall[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      calls.push({ url, method });
      const key = `${method} ${new URL(url).pathname}`;
      if (!(key in responses)) {
        return Response.json({ message: "not found" }, { status: 404 });
      }
      return Response.json(responses[key]);
    }),
  );
  return calls;
};

const signedRequest = (payload: string, secret = WEBHOOK_SECRET): Request => {
  const id = "msg_test_123";
  const timestamp = new Date();
  const signature = new StandardWebhook(secret).sign(id, timestamp, payload);
  return new Request("http://localhost/api/webhook", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "webhook-id": id,
      "webhook-timestamp": Math.floor(timestamp.getTime() / 1000).toString(),
      "webhook-signature": signature,
    },
    body: payload,
  });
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

it("runs against SvelteKit 3", () => {
  expect(VERSION.split(".")[0]).toBe("3");
});

describe("Webhooks", () => {
  const setup = () => {
    const onPayload = vi.fn(async () => {});
    const onLicenseKeyCreated = vi.fn(async () => {});
    // Assigning to RequestHandler checks the handler fits a +server.ts export.
    const POST: RequestHandler = Webhooks({
      webhookKey: WEBHOOK_SECRET,
      onPayload,
      onLicenseKeyCreated,
    });
    return { POST, onPayload, onLicenseKeyCreated };
  };

  it("returns 200 and runs the handlers for a valid signature", async () => {
    const { POST, onPayload, onLicenseKeyCreated } = setup();
    const res = await call(POST, signedRequest(licenseKeyCreated));

    expect(res.status).toBe(200);
    expect(onPayload).toHaveBeenCalledTimes(1);
    expect(onLicenseKeyCreated).toHaveBeenCalledTimes(1);
  });

  it("returns 401 for a bad signature", async () => {
    const { POST, onPayload } = setup();
    // base64 of "some-other-secret"
    const otherSecret = "whsec_c29tZS1vdGhlci1zZWNyZXQ=";
    const res = await call(POST, signedRequest(licenseKeyCreated, otherSecret));

    expect(res.status).toBe(401);
    expect(onPayload).not.toHaveBeenCalled();
  });

  it("returns 401 when the signature headers are missing", async () => {
    const { POST, onPayload } = setup();
    const res = await call(
      POST,
      new Request("http://localhost/api/webhook", {
        method: "POST",
        body: licenseKeyCreated,
      }),
    );

    expect(res.status).toBe(401);
    expect(onPayload).not.toHaveBeenCalled();
  });

  it("returns 200 for an unknown event type and passes it to onPayload", async () => {
    const { POST, onPayload, onLicenseKeyCreated } = setup();
    const unknownEvent = JSON.stringify({
      business_id: "bus_123",
      type: "some.future_event",
      timestamp: "2026-01-01T00:00:00Z",
      data: { foo: "bar" },
    });
    const res = await call(POST, signedRequest(unknownEvent));

    expect(res.status).toBe(200);
    expect(onPayload).toHaveBeenCalledTimes(1);
    expect(onLicenseKeyCreated).not.toHaveBeenCalled();
  });

  it("returns 400 for a signed payload that fails schema validation", async () => {
    const { POST, onPayload } = setup();
    const res = await call(
      POST,
      signedRequest(JSON.stringify({ type: "payment.succeeded" })),
    );

    expect(res.status).toBe(400);
    expect(onPayload).not.toHaveBeenCalled();
  });
});

describe("Checkout", () => {
  it("returns a static checkout URL for GET with a productId", async () => {
    const calls = stubDodoApi({
      "GET /products/prod_123": { product_id: "prod_123" },
    });
    const { GET } = Checkout({
      bearerToken: "test_key",
      environment: "test_mode",
      returnUrl: "https://example.com/success",
    });

    const res = await call(
      GET,
      new Request(
        "http://localhost/api/checkout?productId=prod_123&quantity=2",
      ),
    );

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

  it("returns a 400 response, not a thrown error, for GET without a productId", async () => {
    const { GET } = Checkout({
      bearerToken: "test_key",
      environment: "test_mode",
    });

    const res = await call(GET, new Request("http://localhost/api/checkout"));

    expect(res.status).toBe(400);
    expect(await res.text()).toBe("Please provide productId query parameter");
  });

  it("returns 400 when the product does not exist", async () => {
    stubDodoApi({});
    const { GET } = Checkout({
      bearerToken: "test_key",
      environment: "test_mode",
    });
    vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await call(
      GET,
      new Request("http://localhost/api/checkout?productId=prod_missing"),
    );

    expect(res.status).toBe(400);
    expect(await res.text()).toBe("Product not found");
  });

  it("creates a checkout session for POST with a session payload", async () => {
    const calls = stubDodoApi({
      "POST /checkouts": {
        session_id: "cks_123",
        checkout_url: "https://test.checkout.dodopayments.com/session/cks_123",
      },
    });
    const { POST } = Checkout({
      bearerToken: "test_key",
      environment: "test_mode",
      type: "session",
    });

    const res = await call(
      POST,
      new Request("http://localhost/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          product_cart: [{ product_id: "prod_123", quantity: 1 }],
        }),
      }),
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      checkout_url: "https://test.checkout.dodopayments.com/session/cks_123",
    });
    expect(calls).toHaveLength(1);
  });

  it("returns 400 for POST with an invalid JSON body", async () => {
    const { POST } = Checkout({
      bearerToken: "test_key",
      environment: "test_mode",
      type: "session",
    });

    const res = await call(
      POST,
      new Request("http://localhost/api/checkout", {
        method: "POST",
        body: "{not json",
      }),
    );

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
    const { GET } = CustomerPortal({
      bearerToken: "test_key",
      environment: "test_mode",
    });

    const res = await call(
      GET,
      new Request(
        "http://localhost/api/customer-portal?customer_id=cus_123&send_email=true",
      ),
    );

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(
      "https://test.customer.dodopayments.com/session/abc",
    );
    expect(new URL(calls[0]?.url ?? "").searchParams.get("send_email")).toBe(
      "true",
    );
  });

  it("returns 400 without a customer_id", async () => {
    const { GET } = CustomerPortal({
      bearerToken: "test_key",
      environment: "test_mode",
    });

    const res = await call(
      GET,
      new Request("http://localhost/api/customer-portal"),
    );

    expect(res.status).toBe(400);
  });

  it("returns 500 when the portal session cannot be created", async () => {
    stubDodoApi({});
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { GET } = CustomerPortal({
      bearerToken: "test_key",
      environment: "test_mode",
    });

    const res = await call(
      GET,
      new Request("http://localhost/api/customer-portal?customer_id=cus_404"),
    );

    expect(res.status).toBe(500);
  });
});
