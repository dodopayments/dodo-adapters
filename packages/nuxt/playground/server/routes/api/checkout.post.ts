// defineEventHandler, useRuntimeConfig and the Dodo Payments handlers are
// auto-imported: the module registers its runtime/server directory.
export default defineEventHandler((event) => {
  const {
    private: { bearerToken, environment },
  } = useRuntimeConfig();

  const handler = checkoutHandler({
    bearerToken,
    environment: environment as "live_mode" | "test_mode",
    type: "dynamic",
  });

  return handler(event);
});
