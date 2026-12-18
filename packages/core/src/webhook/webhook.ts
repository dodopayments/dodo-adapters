/**
 * @module webhook
 * @description Server-only webhook verification utilities.
 * This module uses Node.js crypto and should only be imported in server contexts.
 * @see https://github.com/dodopayments/dodo-adapters for usage examples
 */

import {
  WebhookEventHandlers,
  WebhookPayload,
  Resolve,
  WebhookPayloadSchema,
  HandlerWithContext,
  WEBHOOK_EVENT_HANDLER_NAMES,
  isKnownWebhookEventType,
} from "../schemas/webhook";
import {
  Webhook as StandardWebhook,
  WebhookVerificationError,
} from "./vendor/standardwebhook";

export type WebhookHandlerConfig<TContext = void> = Resolve<
  {
    webhookKey: string;
    onPayload?: HandlerWithContext<TContext, WebhookPayload>;
  } & WebhookEventHandlers<TContext>
>;

// Overload signatures
export function handleWebhookPayload(
  payload: WebhookPayload,
  config: WebhookHandlerConfig<void>,
): Promise<void>;
export function handleWebhookPayload<TContext>(
  payload: WebhookPayload,
  config: WebhookHandlerConfig<TContext>,
  context: TContext,
): Promise<void>;

// Implementation
export async function handleWebhookPayload<TContext = void>(
  payload: WebhookPayload,
  config: WebhookHandlerConfig<TContext>,
  context?: TContext,
) {
  // Helper function to call handlers with or without context
  const callHandler = <TPayload>(
    handler: ((...args: any[]) => Promise<void>) | undefined,
    payload: TPayload,
  ) => {
    if (!handler) return;
    if (context !== undefined) {
      return handler(context, payload);
    }
    return handler(payload);
  };

  if (config.onPayload) {
    await callHandler(config.onPayload, payload);
  }

  if (isKnownWebhookEventType(payload.type)) {
    await callHandler(
      config[WEBHOOK_EVENT_HANDLER_NAMES[payload.type]],
      payload,
    );
  }
}

/**
 * Thrown by `verifyWebhookPayload` when the `webhook-*` signature headers do
 * not match the body. Adapters answer it with 401.
 */
export class WebhookSignatureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WebhookSignatureError";
  }
}

/**
 * Thrown by `verifyWebhookPayload` when a correctly signed body is not valid
 * JSON or does not match the schema of its event type. Adapters answer it
 * with 400.
 */
export class WebhookPayloadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WebhookPayloadError";
  }
}

/**
 * Verifies the Standard Webhooks signature of `body` and parses it.
 *
 * @throws {WebhookSignatureError} when the signature does not verify.
 * @throws {WebhookPayloadError} when the body is not a valid event payload.
 */
export const verifyWebhookPayload = async ({
  webhookKey,
  headers,
  body,
}: {
  webhookKey: string;
  headers: Record<string, string>;
  body: string;
}): Promise<WebhookPayload> => {
  const standardWebhook = new StandardWebhook(webhookKey);

  // `verify` checks the signature first, then JSON-parses the body.
  let json: unknown;
  try {
    json = standardWebhook.verify(body, headers);
  } catch (e) {
    if (e instanceof WebhookVerificationError) {
      throw new WebhookSignatureError(e.message);
    }
    if (e instanceof SyntaxError) {
      throw new WebhookPayloadError("Webhook body is not valid JSON");
    }

    throw e;
  }

  const {
    success,
    data: payload,
    error,
  } = WebhookPayloadSchema.safeParse(json);

  if (!success) {
    throw new WebhookPayloadError(error.message);
  }

  return payload;
};
