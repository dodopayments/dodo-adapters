import {
  Webhook as StandardWebhook,
  WebhookVerificationError,
} from "standardwebhooks";
import {
  type WebhookHandlerConfig,
  handleWebhookPayload,
} from "@dodopayments/core/webhook";
import { WebhookPayloadSchema } from "@dodopayments/core/schemas";
import type { RouteHandler } from "../types";

/**
 * React Router 7 Webhook action.
 *
 * Verifies the Standard Webhooks signature, validates the payload and calls
 * the matching event handler. Answers 405 for non-POST requests, 401 for a
 * bad signature, 400 for an invalid body and 200 once the handlers finish.
 * Errors thrown by your handlers propagate to React Router.
 *
 * @example
 * export const action = Webhooks({ webhookKey, onPayload: async (p) => {} });
 */
export const Webhooks = ({
  webhookKey,
  ...eventHandlers
}: WebhookHandlerConfig): RouteHandler => {
  const standardWebhook = new StandardWebhook(webhookKey);

  return async ({ request }) => {
    if (request.method !== "POST") {
      return new Response("Method not allowed. Use POST", { status: 405 });
    }

    const headers = {
      "webhook-id": request.headers.get("webhook-id") ?? "",
      "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
      "webhook-signature": request.headers.get("webhook-signature") ?? "",
    };

    const rawBody = await request.text();

    try {
      standardWebhook.verify(rawBody, headers);
    } catch (error) {
      if (error instanceof WebhookVerificationError) {
        return new Response(error.message, { status: 401 });
      }
      return new Response("Error while verifying webhook", { status: 500 });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return new Response(`Invalid JSON: ${message}`, { status: 400 });
    }

    const { success, data, error } = WebhookPayloadSchema.safeParse(parsed);
    if (!success) {
      return new Response(`Error parsing webhook payload: ${error.message}`, {
        status: 400,
      });
    }

    await handleWebhookPayload(data, { webhookKey, ...eventHandlers });

    return new Response(null, { status: 200 });
  };
};
