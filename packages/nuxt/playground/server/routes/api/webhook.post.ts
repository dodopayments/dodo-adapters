// defineEventHandler, useRuntimeConfig and the Dodo Payments handlers are
// auto-imported: the module registers its runtime/server directory.
export default defineEventHandler((event) => {
  const {
    private: { webhookKey },
  } = useRuntimeConfig();

  const handler = Webhooks({
    webhookKey: webhookKey,
    onPayload: async (payload) => {
      // Handle here
    },
  });

  return handler(event);
});
