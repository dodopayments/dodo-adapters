import DodoPayments, { type ClientOptions } from "dodopayments";
import type { RouteHandler } from "../types";

export type CustomerPortalConfig = Pick<
  ClientOptions,
  "environment" | "bearerToken"
>;

/**
 * React Router 7 Customer Portal loader.
 *
 * Reads `customer_id` (required) and `send_email` (optional) from the query
 * string and redirects (307) to a new customer portal session.
 *
 * This handler does not authenticate the caller: mount it behind your own
 * authentication and check the signed-in user owns `customer_id`.
 *
 * @example
 * export const loader = CustomerPortal({ bearerToken, environment });
 */
export const CustomerPortal = ({
  bearerToken,
  environment,
}: CustomerPortalConfig): RouteHandler => {
  return async ({ request }) => {
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get("customer_id");
    const sendEmailParam = searchParams.get("send_email");
    const params: { send_email?: boolean } = {};
    if (sendEmailParam !== null) {
      params.send_email = sendEmailParam === "true";
    }
    if (!customerId) {
      return new Response("Missing customerId in query parameters", {
        status: 400,
      });
    }

    const dodopayments = new DodoPayments({ bearerToken, environment });

    try {
      const session = await dodopayments.customers.customerPortal.create(
        customerId,
        params,
      );
      return Response.redirect(session.link, 307);
    } catch (error) {
      console.error("Error creating customer portal session:", error);
      const message = error instanceof Error ? error.message : String(error);
      return new Response(
        `Failed to create customer portal session: ${message}`,
        { status: 500 },
      );
    }
  };
};
