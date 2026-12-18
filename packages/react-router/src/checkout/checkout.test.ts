import { describe, it, expect, vi, beforeEach } from "vitest";

const { retrieveProduct } = vi.hoisted(() => ({ retrieveProduct: vi.fn() }));

vi.mock("dodopayments", () => ({
  default: class {
    products = { retrieve: retrieveProduct };
  },
}));

import { Checkout } from "./checkout";

const config = {
  bearerToken: "test_key",
  environment: "test_mode",
  returnUrl: "https://app.example.com/success",
} as const;

describe("Checkout (static)", () => {
  beforeEach(() => {
    retrieveProduct.mockReset();
  });

  it("answers the checkout URL as JSON for a valid productId", async () => {
    retrieveProduct.mockResolvedValue({ product_id: "prod_123" });
    const loader = Checkout({ ...config, type: "static" });

    const response = await loader({
      request: new Request(
        "https://app.example.com/api/checkout?productId=prod_123&quantity=2",
      ),
    });

    expect(response.status).toBe(200);
    const { checkout_url } = (await response.json()) as {
      checkout_url: string;
    };
    const url = new URL(checkout_url);
    expect(url.origin).toBe("https://test.checkout.dodopayments.com");
    expect(url.pathname).toBe("/buy/prod_123");
    expect(url.searchParams.get("quantity")).toBe("2");
    expect(url.searchParams.get("redirect_url")).toBe(config.returnUrl);
    expect(retrieveProduct).toHaveBeenCalledWith("prod_123");
  });

  it("answers 400 when productId is missing", async () => {
    const loader = Checkout({ ...config, type: "static" });

    const response = await loader({
      request: new Request("https://app.example.com/api/checkout"),
    });

    expect(response.status).toBe(400);
    expect(await response.text()).toBe(
      "Please provide productId query parameter",
    );
    expect(retrieveProduct).not.toHaveBeenCalled();
  });

  it("answers 400 when the product does not exist", async () => {
    retrieveProduct.mockRejectedValue(new Error("404"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const loader = Checkout({ ...config, type: "static" });

    const response = await loader({
      request: new Request(
        "https://app.example.com/api/checkout?productId=prod_missing",
      ),
    });

    expect(response.status).toBe(400);
    expect(await response.text()).toBe("Product not found");
  });
});

describe("Checkout (POST)", () => {
  it("answers 400 for a body that is not JSON", async () => {
    const action = Checkout({ ...config, type: "session" });

    const response = await action({
      request: new Request("https://app.example.com/api/checkout", {
        method: "POST",
        body: "not json",
      }),
    });

    expect(response.status).toBe(400);
    expect(await response.text()).toBe("Invalid JSON body");
  });
});
