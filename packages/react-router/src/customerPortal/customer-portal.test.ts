import { describe, it, expect, vi } from "vitest";

const { createPortal } = vi.hoisted(() => ({ createPortal: vi.fn() }));

vi.mock("dodopayments", () => ({
  default: class {
    customers = { customerPortal: { create: createPortal } };
  },
}));

import { CustomerPortal } from "./customer-portal";

const loader = CustomerPortal({
  bearerToken: "test_key",
  environment: "test_mode",
});

describe("CustomerPortal", () => {
  it("redirects (307) to the portal session link", async () => {
    createPortal.mockResolvedValue({ link: "https://portal.example.com/s" });

    const response = await loader({
      request: new Request(
        "https://app.example.com/api/portal?customer_id=cus_123&send_email=true",
      ),
    });

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://portal.example.com/s",
    );
    expect(createPortal).toHaveBeenCalledWith("cus_123", { send_email: true });
  });

  it("answers 400 when customer_id is missing", async () => {
    const response = await loader({
      request: new Request("https://app.example.com/api/portal"),
    });

    expect(response.status).toBe(400);
  });
});
