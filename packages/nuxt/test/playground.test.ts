import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Webhook as StandardWebhook } from "standardwebhooks";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Runs the production build of the playground (`npm run build:playground`,
// built with the Nuxt version in devDependencies). The playground's API routes
// use the handlers through the module's server auto-imports, so this checks
// that the module installs and works in a real Nuxt app.

const serverEntry = fileURLToPath(
  new URL("../playground/.output/server/index.mjs", import.meta.url),
);

// base64 of "test-webhook-secret"
const WEBHOOK_SECRET = "whsec_dGVzdC13ZWJob29rLXNlY3JldA==";
const PORT = 3000 + Math.floor(Math.random() * 1000);
const BASE_URL = `http://127.0.0.1:${PORT}`;

let server: ChildProcess | undefined;

const waitForServer = async (timeoutMs: number) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error(`Playground server did not start on ${BASE_URL}`);
};

const signedInit = (payload: string, secret = WEBHOOK_SECRET): RequestInit => {
  const id = "msg_test_123";
  const timestamp = new Date();
  const signature = new StandardWebhook(secret).sign(id, timestamp, payload);
  return {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "webhook-id": id,
      "webhook-timestamp": Math.floor(timestamp.getTime() / 1000).toString(),
      "webhook-signature": signature,
    },
    body: payload,
  };
};

const unknownEvent = JSON.stringify({
  business_id: "bus_123",
  type: "some.future_event",
  timestamp: "2026-01-01T00:00:00Z",
  data: { foo: "bar" },
});

describe("playground production build", () => {
  beforeAll(async () => {
    if (!existsSync(serverEntry)) {
      throw new Error(
        `${serverEntry} is missing. Run "npm run build:playground" first.`,
      );
    }
    server = spawn(process.execPath, [serverEntry], {
      env: {
        ...process.env,
        PORT: String(PORT),
        HOST: "127.0.0.1",
        NUXT_PRIVATE_WEBHOOK_KEY: WEBHOOK_SECRET,
        NUXT_PRIVATE_BEARER_TOKEN: "test_key",
        NUXT_PRIVATE_ENVIRONMENT: "test_mode",
      },
      stdio: "ignore",
    });
    await waitForServer(15_000);
  }, 20_000);

  afterAll(() => {
    server?.kill();
  });

  it("returns 200 for a webhook with a valid signature", async () => {
    const res = await fetch(
      `${BASE_URL}/api/webhook`,
      signedInit(unknownEvent),
    );
    expect(res.status).toBe(200);
  });

  it("returns 401 for a webhook with a bad signature", async () => {
    // base64 of "some-other-secret"
    const otherSecret = "whsec_c29tZS1vdGhlci1zZWNyZXQ=";
    const res = await fetch(
      `${BASE_URL}/api/webhook`,
      signedInit(unknownEvent, otherSecret),
    );
    expect(res.status).toBe(401);
  });

  it("returns 400 from the checkout route without a productId", async () => {
    const res = await fetch(`${BASE_URL}/api/checkout`);
    expect(res.status).toBe(400);
  });

  it("returns 400 from the customer portal route without a customer_id", async () => {
    const res = await fetch(`${BASE_URL}/api/customer-portal`);
    expect(res.status).toBe(400);
  });
});
