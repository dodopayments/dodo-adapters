import type { RequestEvent, RequestHandler } from "@sveltejs/kit";
import { textResponse } from "../http";
import {
  buildCheckoutUrl,
  type CheckoutHandlerConfig,
  checkoutQuerySchema,
  dynamicCheckoutBodySchema,
  checkoutSessionPayloadSchema,
} from "@dodopayments/core/checkout";

export const Checkout = (config: CheckoutHandlerConfig) => {
  const getHandler: RequestHandler = async (event: RequestEvent) => {
    const searchParams = event.url.searchParams;
    const queryParams = Object.fromEntries(searchParams);

    if (!queryParams.productId) {
      return textResponse(400, "Please provide productId query parameter");
    }

    const {
      success,
      data,
      error: zodError,
    } = checkoutQuerySchema.safeParse(queryParams);

    if (!success) {
      if (zodError.errors.some((e: any) => e.path.toString() === "productId")) {
        return textResponse(400, "Please provide productId query parameter");
      }
      return textResponse(
        400,
        `Invalid query parameters.\n ${zodError.message}`,
      );
    }

    let urlStr = "";
    try {
      urlStr = await buildCheckoutUrl({ queryParams: data, ...config });
    } catch (err: any) {
      return textResponse(400, err.message);
    }

    return Response.json({ checkout_url: urlStr });
  };

  const postHandler: RequestHandler = async (event: RequestEvent) => {
    let body: unknown;
    try {
      body = await event.request.json();
    } catch (e) {
      return textResponse(400, "Invalid JSON body");
    }

    if (config.type === "dynamic") {
      // Handle dynamic checkout
      const {
        success,
        data,
        error: zodError,
      } = dynamicCheckoutBodySchema.safeParse(body);

      if (!success) {
        return textResponse(400, `Invalid request body.\n ${zodError.message}`);
      }

      let urlStr = "";
      try {
        urlStr = await buildCheckoutUrl({
          body: data,
          ...config,
          type: "dynamic",
        });
      } catch (err: any) {
        return textResponse(400, err.message);
      }

      return Response.json({ checkout_url: urlStr });
    } else {
      // Handle checkout session
      const {
        success,
        data,
        error: zodError,
      } = checkoutSessionPayloadSchema.safeParse(body);

      if (!success) {
        return textResponse(
          400,
          `Invalid checkout session payload.\n ${zodError.message}`,
        );
      }

      let urlStr = "";
      try {
        urlStr = await buildCheckoutUrl({
          sessionPayload: data,
          ...config,
          type: "session",
        });
      } catch (err: any) {
        return textResponse(400, err.message);
      }

      return Response.json({ checkout_url: urlStr });
    }
  };

  // SvelteKit expects named exports for HTTP verbs
  return {
    GET: getHandler,
    POST: postHandler,
  };
};
