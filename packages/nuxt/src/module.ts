import {
  addServerImportsDir,
  createResolver,
  defineNuxtModule,
} from "@nuxt/kit";

// Module options TypeScript interface definition
export type ModuleOptions = Record<string, unknown>;

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: "@dodopayments/nuxt",
    configKey: "dodopayments",
    compatibility: {
      nuxt: "^3.13.1 || ^4.0.0",
    },
  },
  // Default configuration options of the Nuxt module
  defaults: {},
  setup(_options, _nuxt) {
    const resolver = createResolver(import.meta.url);

    addServerImportsDir(resolver.resolve("./runtime/server"));
  },
});
