import {
  buildCheckoutUrl,
  type CheckoutHandlerConfig,
  checkoutQuerySchema,
  dynamicCheckoutBodySchema,
  checkoutSessionPayloadSchema,
} from "@dodopayments/core/checkout";
import type { RouteHandler } from "../types";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const missingProductId = () =>
  new Response("Please provide productId query parameter", { status: 400 });

async function buildUrlResponse(
  build: () => Promise<string>,
): Promise<Response> {
  try {
    return Response.json({ checkout_url: await build() });
  } catch (error) {
    return new Response(errorMessage(error), { status: 400 });
  }
}

async function handlePost(
  request: Request,
  config: CheckoutHandlerConfig,
): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON body", { status: 400 });
  }

  if (config.type === "dynamic") {
    const { success, data, error } = dynamicCheckoutBodySchema.safeParse(body);
    if (!success) {
      return new Response(`Invalid request body.\n ${error.message}`, {
        status: 400,
      });
    }
    return buildUrlResponse(() =>
      buildCheckoutUrl({ body: data, ...config, type: "dynamic" }),
    );
  }

  const { success, data, error } = checkoutSessionPayloadSchema.safeParse(body);
  if (!success) {
    return new Response(
      `Invalid checkout session payload.\n ${error.message}`,
      { status: 400 },
    );
  }
  return buildUrlResponse(() =>
    buildCheckoutUrl({ sessionPayload: data, ...config, type: "session" }),
  );
}

async function handleGet(
  request: Request,
  config: CheckoutHandlerConfig,
): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const queryParams = Object.fromEntries(searchParams);
  if (!queryParams.productId) {
    return missingProductId();
  }
  const { success, data, error } = checkoutQuerySchema.safeParse(queryParams);
  if (!success) {
    if (error.issues.some((issue) => issue.path.toString() === "productId")) {
      return missingProductId();
    }
    return new Response(`Invalid query parameters.\n ${error.message}`, {
      status: 400,
    });
  }
  return buildUrlResponse(() =>
    buildCheckoutUrl({ queryParams: data, ...config }),
  );
}

/**
 * React Router 7 Checkout handler.
 *
 * GET requests (loader) build a static checkout URL from the query string.
 * POST requests (action) build a dynamic checkout (`type: "dynamic"`) or a
 * checkout session (any other type) from the JSON body. Every success answers
 * `{ checkout_url }` as JSON.
 *
 * @example
 * export const loader = Checkout({ ...config, type: "static" });
 * export const action = Checkout({ ...config, type: "session" });
 */
export function Checkout(config: CheckoutHandlerConfig): RouteHandler {
  return async ({ request }) =>
    request.method === "POST"
      ? handlePost(request, config)
      : handleGet(request, config);
}
