import { describe, it, expect, vi } from "vitest";
import { Webhook as StandardWebhook } from "standardwebhooks";
import { Webhooks } from "./webhook";

const WEBHOOK_KEY = `whsec_${Buffer.from("react-router-test-secret").toString("base64")}`;
const URL_ = "https://app.example.com/api/webhook";

const licenseKeyCreated = {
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
};

function signedRequest(body: string, key = WEBHOOK_KEY): Request {
  const id = "msg_123";
  const timestamp = new Date();
  const signature = new StandardWebhook(key).sign(id, timestamp, body);
  return new Request(URL_, {
    method: "POST",
    body,
    headers: {
      "webhook-id": id,
      "webhook-timestamp": String(Math.floor(timestamp.getTime() / 1000)),
      "webhook-signature": signature,
    },
  });
}

describe("Webhooks", () => {
  it("answers 200 and calls the event handler when the signature is valid", async () => {
    const onLicenseKeyCreated = vi.fn().mockResolvedValue(undefined);
    const action = Webhooks({ webhookKey: WEBHOOK_KEY, onLicenseKeyCreated });

    const response = await action({
      request: signedRequest(JSON.stringify(licenseKeyCreated)),
    });

    expect(response.status).toBe(200);
    expect(onLicenseKeyCreated).toHaveBeenCalledTimes(1);
    expect(onLicenseKeyCreated.mock.calls[0]?.[0]).toMatchObject({
      type: "license_key.created",
      data: { id: "lic_123", key: "KEY-123" },
    });
  });

  it("answers 401 and calls no handler when the signature is wrong", async () => {
    const onPayload = vi.fn().mockResolvedValue(undefined);
    const otherKey = `whsec_${Buffer.from("a-different-secret").toString("base64")}`;
    const action = Webhooks({ webhookKey: WEBHOOK_KEY, onPayload });

    const response = await action({
      request: signedRequest(JSON.stringify(licenseKeyCreated), otherKey),
    });

    expect(response.status).toBe(401);
    expect(onPayload).not.toHaveBeenCalled();
  });

  it("answers 200 and calls onPayload for an unknown event type", async () => {
    const onPayload = vi.fn().mockResolvedValue(undefined);
    const action = Webhooks({ webhookKey: WEBHOOK_KEY, onPayload });
    const body = JSON.stringify({
      business_id: "bus_123",
      type: "future.event",
      timestamp: "2026-01-01T00:00:00Z",
      data: { anything: true },
    });

    const response = await action({ request: signedRequest(body) });

    expect(response.status).toBe(200);
    expect(onPayload).toHaveBeenCalledTimes(1);
    expect(onPayload.mock.calls[0]?.[0]).toMatchObject({
      type: "future.event",
    });
  });

  it("answers 400 when a signed body is not a valid payload", async () => {
    const onPayload = vi.fn().mockResolvedValue(undefined);
    const action = Webhooks({ webhookKey: WEBHOOK_KEY, onPayload });

    const response = await action({
      request: signedRequest(JSON.stringify({ type: "license_key.created" })),
    });

    expect(response.status).toBe(400);
    expect(onPayload).not.toHaveBeenCalled();
  });

  it("answers 405 for a non-POST request", async () => {
    const action = Webhooks({ webhookKey: WEBHOOK_KEY });

    const response = await action({ request: new Request(URL_) });

    expect(response.status).toBe(405);
  });
});
