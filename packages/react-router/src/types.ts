import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";

/**
 * The part of a React Router 7 loader/action argument the Dodo Payments
 * handlers read. Any `LoaderFunctionArgs`, `ActionFunctionArgs` or generated
 * `Route.LoaderArgs` / `Route.ActionArgs` satisfies it.
 */
export type RouteHandlerArgs = Pick<
  LoaderFunctionArgs | ActionFunctionArgs,
  "request"
>;

/** A React Router 7 loader or action that answers with a `Response`. */
export type RouteHandler = (args: RouteHandlerArgs) => Promise<Response>;
