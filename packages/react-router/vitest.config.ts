import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Run @dodopayments/core through Vite so `vi.mock("dodopayments")` also
    // replaces the SDK that core's checkout helpers import.
    server: { deps: { inline: ["@dodopayments/core"] } },
  },
});
