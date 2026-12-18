/**
 * Builds a plain-text error response.
 *
 * The handlers return their errors instead of throwing `error()` from
 * `@sveltejs/kit`. SvelteKit recognises a thrown `HttpError` with
 * `instanceof`, so an `error()` from a different copy of the kit than the
 * app's (such as one bundled into this package) is treated as an unexpected
 * error and turned into a 500. A returned `Response` keeps the intended status
 * on every SvelteKit major and needs no runtime import from `@sveltejs/kit`.
 */
export const textResponse = (status: number, message: string): Response =>
  new Response(message, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
