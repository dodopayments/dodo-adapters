import { Webhook } from "standardwebhooks";
import { describe, expect, it, vi } from "vitest";

import {
  invoiceData,
  paymentData,
  subscriptionData,
  webhookEvent,
} from "../../../../test-utils/webhook-fixtures";
import {
  WEBHOOK_EVENT_HANDLER_NAMES,
  WebhookPayloadSchema,
} from "../schemas/webhook";
import {
  handleWebhookPayload,
  verifyWebhookPayload,
  WebhookPayloadError,
  WebhookSignatureError,
  type WebhookHandlerConfig,
} from "./webhook";

// Events added in core 1.0.0 (dodopayments 2.66), with their fixture data.
const newEvents = [
  ["invoice.finalized", invoiceData],
  ["invoice.sent", invoiceData],
  ["invoice.paid", invoiceData],
  ["invoice.payment_failed", invoiceData],
  ["invoice.past_due", invoiceData],
  ["invoice.reopened", invoiceData],
  ["invoice.voided", invoiceData],
  ["invoice.marked_uncollectable", invoiceData],
  ["subscription.past_due", { ...subscriptionData, status: "past_due" }],
  ["subscription.payment_method_inactive", subscriptionData],
] as const;

describe("core 1.0.0 webhook events", () => {
  it.each(newEvents)("%s parses as a known event", (type, data) => {
    const parsed = WebhookPayloadSchema.parse(webhookEvent(type, data));

    expect(parsed.type).toBe(type);
    expect(parsed.data).toMatchObject({ future_field: "kept" });
  });

  it.each(newEvents)(
    "%s dispatches to its handler only",
    async (type, data) => {
      const handlerName = WEBHOOK_EVENT_HANDLER_NAMES[type];
      const handler = vi.fn(async () => undefined);
      const onPaymentSucceeded = vi.fn(async () => undefined);
      const config: WebhookHandlerConfig = {
        webhookKey: "whsec_unused",
        onPaymentSucceeded,
      };
      config[handlerName] = handler;
      const payload = WebhookPayloadSchema.parse(webhookEvent(type, data));

      await handleWebhookPayload(payload, config);

      expect(handler).toHaveBeenCalledExactlyOnceWith(payload);
      expect(onPaymentSucceeded).not.toHaveBeenCalled();
    },
  );

  it("uses the 1.0.0 handler names", () => {
    expect(
      newEvents.map(([type]) => WEBHOOK_EVENT_HANDLER_NAMES[type]),
    ).toEqual([
      "onInvoiceFinalized",
      "onInvoiceSent",
      "onInvoicePaid",
      "onInvoicePaymentFailed",
      "onInvoicePastDue",
      "onInvoiceReopened",
      "onInvoiceVoided",
      "onInvoiceMarkedUncollectable",
      "onSubscriptionPastDue",
      "onSubscriptionPaymentMethodInactive",
    ]);
  });
});

describe("unknown fields survive webhook parsing", () => {
  it("keeps unknown keys on the envelope and nested entities", () => {
    const parsed = WebhookPayloadSchema.parse(
      webhookEvent("payment.succeeded", paymentData),
    );

    expect(parsed).toMatchObject({
      future_envelope_field: "kept",
      data: {
        future_field: "kept",
        // Fields added in 1.0.0, parsed with their SDK types.
        charge_type: "renewal",
        subscription_ids: ["sub_1", "sub_2"],
        service_periods: [{ subscription_id: "sub_1" }],
        three_ds_status: "authenticated",
      },
    });
  });

  it("parses the subscription fields added in 1.0.0", () => {
    const parsed = WebhookPayloadSchema.parse(
      webhookEvent("subscription.active", subscriptionData),
    );

    expect(parsed.data).toMatchObject({
      billing_mode: "invoice_led",
      collection_method: "manual",
      payment_terms_days: 30,
      has_payment_method: false,
      cancelled_by: { actor_type: "merchant_user" },
    });
  });
});

describe("verifyWebhookPayload errors", () => {
  const secret = `whsec_${Buffer.from("core-test-secret").toString("base64")}`;
  const sign = (body: string, key: string = secret) => {
    const timestamp = new Date();
    return {
      "webhook-id": "msg_1",
      "webhook-timestamp": Math.floor(timestamp.getTime() / 1000).toString(),
      "webhook-signature": new Webhook(key).sign("msg_1", timestamp, body),
    };
  };

  it("throws WebhookSignatureError for a bad signature", async () => {
    const body = JSON.stringify(webhookEvent("invoice.paid", invoiceData));
    const otherKey = `whsec_${Buffer.from("other").toString("base64")}`;

    await expect(
      verifyWebhookPayload({
        webhookKey: secret,
        headers: sign(body, otherKey),
        body,
      }),
    ).rejects.toBeInstanceOf(WebhookSignatureError);
  });

  it("throws WebhookPayloadError for a signed body that fails its schema", async () => {
    const body = JSON.stringify(webhookEvent("invoice.paid", { id: "x" }));

    await expect(
      verifyWebhookPayload({ webhookKey: secret, headers: sign(body), body }),
    ).rejects.toBeInstanceOf(WebhookPayloadError);
  });

  it("throws WebhookPayloadError for a signed body that is not JSON", async () => {
    const body = "not json";

    await expect(
      verifyWebhookPayload({ webhookKey: secret, headers: sign(body), body }),
    ).rejects.toBeInstanceOf(WebhookPayloadError);
  });

  it("returns the parsed payload for a valid signature", async () => {
    const body = JSON.stringify(webhookEvent("invoice.paid", invoiceData));

    await expect(
      verifyWebhookPayload({ webhookKey: secret, headers: sign(body), body }),
    ).resolves.toMatchObject({ type: "invoice.paid" });
  });
});
