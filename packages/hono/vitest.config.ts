import { defineConfig } from "vitest/config";

// The handler tests run twice: once against the Hono 5 devDependency and once
// against Hono 4 (installed under the "hono-v4" alias), so both peer majors
// stay covered.
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        test: { name: "hono-5", provide: { honoMajor: 5 } },
      },
      {
        extends: true,
        test: { name: "hono-4", provide: { honoMajor: 4 } },
        resolve: {
          alias: [{ find: /^hono$/, replacement: "hono-v4" }],
        },
      },
    ],
  },
});
