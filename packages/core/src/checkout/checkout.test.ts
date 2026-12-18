import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  checkoutSessionPayloadSchema,
  createCheckoutSession,
} from "./checkout";

const minimalPayload = {
  product_cart: [{ product_id: "prod_123", quantity: 1 }],
};

describe("checkoutSessionPayloadSchema", () => {
  const minimal = { product_cart: [{ product_id: "prod_123", quantity: 1 }] };

  it("accepts a minimal payload", () => {
    expect(checkoutSessionPayloadSchema.safeParse(minimal).success).toBe(true);
  });

  it("accepts explicit null for nullable top-level fields (SDK parity)", () => {
    const result = checkoutSessionPayloadSchema.safeParse({
      ...minimal,
      customer: null,
      billing_address: null,
      subscription_data: null,
      metadata: null,
      discount_codes: null,
      allowed_payment_method_types: null,
      return_url: null,
      cancel_url: null,
    });
    expect(result.success).toBe(true);
  });

  it("accepts explicit null in nested billing address and customer fields", () => {
    const result = checkoutSessionPayloadSchema.safeParse({
      ...minimal,
      customer: { email: "a@b.com", name: null, phone_number: null },
      billing_address: {
        country: "US",
        street: null,
        city: null,
        state: null,
        zipcode: null,
      },
    });
    expect(result.success).toBe(true);
  });

  it("accepts explicit null for nullable product cart item fields", () => {
    const result = checkoutSessionPayloadSchema.safeParse({
      product_cart: [
        {
          product_id: "prod_123",
          quantity: 1,
          addons: null,
          amount: null,
          credit_entitlements: null,
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("allows string, number, and boolean metadata values (SDK Metadata)", () => {
    const result = checkoutSessionPayloadSchema.safeParse({
      ...minimal,
      metadata: { plan: "pro", seats: 5, trial: true },
    });
    expect(result.success).toBe(true);
  });

  it("rejects null for customization and feature_flags (not nullable in SDK)", () => {
    expect(
      checkoutSessionPayloadSchema.safeParse({
        ...minimal,
        customization: null,
      }).success,
    ).toBe(false);
    expect(
      checkoutSessionPayloadSchema.safeParse({
        ...minimal,
        feature_flags: null,
      }).success,
    ).toBe(false);
  });
});

const { checkoutSessionsCreate } = vi.hoisted(() => ({
  checkoutSessionsCreate: vi.fn(async (_params: unknown) => ({
    session_id: "cks_1",
    checkout_url: "https://test.checkout.dodopayments.com/session/cks_1",
  })),
}));

vi.mock("dodopayments", () => ({
  default: class {
    checkoutSessions = { create: checkoutSessionsCreate };
  },
}));

describe("createCheckoutSession (mocked SDK)", () => {
  const config = { bearerToken: "test_key", environment: "test_mode" as const };

  beforeEach(() => {
    checkoutSessionsCreate.mockClear();
  });

  it("forwards the checkout options added in core 1.0.0 to checkoutSessions.create", async () => {
    await createCheckoutSession(
      {
        product_cart: [
          {
            product_id: "prod_1",
            quantity: 1,
            addons: [
              {
                addon_id: "addon_1",
                quantity: 2,
                min_quantity: 1,
                max_quantity: 5,
              },
            ],
          },
        ],
        allowed_payment_method_types: ["splitit", "stripe_link", "credit"],
        billing_address: { country: "US" },
        billing_currency: "USD",
        feature_flags: {
          require_cardholder_name: true,
          require_tax_id: true,
          require_terms_acceptance: true,
          single_page: true,
        },
        customization: {
          checkout_variant: "express",
          payment_method_layout: "tabs",
          show_inline_discount_input: true,
          show_non_express_payment_methods: false,
        },
      },
      config,
    );

    expect(checkoutSessionsCreate).toHaveBeenCalledExactlyOnceWith({
      product_cart: [
        {
          product_id: "prod_1",
          quantity: 1,
          addons: [
            {
              addon_id: "addon_1",
              quantity: 2,
              min_quantity: 1,
              max_quantity: 5,
            },
          ],
        },
      ],
      allowed_payment_method_types: ["splitit", "stripe_link", "credit"],
      billing_address: { country: "US" },
      billing_currency: "USD",
      feature_flags: {
        require_cardholder_name: true,
        require_tax_id: true,
        require_terms_acceptance: true,
        single_page: true,
      },
      customization: {
        checkout_variant: "express",
        payment_method_layout: "tabs",
        show_inline_discount_input: true,
        show_non_express_payment_methods: false,
      },
    });
  });

  it("does not forward request fields core does not model", async () => {
    await createCheckoutSession(
      checkoutSessionPayloadSchema.parse({
        product_cart: [
          { product_id: "prod_1", quantity: 1, future_item_field: "x" },
        ],
        future_top_level_field: { nested: true },
        feature_flags: { future_flag: true },
        customization: { future_option: "y" },
      }),
      config,
    );

    const [params] = checkoutSessionsCreate.mock.calls[0];
    expect(params).not.toHaveProperty("future_top_level_field");
    expect(params).not.toHaveProperty(["product_cart", 0, "future_item_field"]);
    expect(params).not.toHaveProperty(["feature_flags", "future_flag"]);
    expect(params).not.toHaveProperty(["customization", "future_option"]);
  });

  it("rejects the deprecated sunbit payment method before calling the API", async () => {
    await expect(
      createCheckoutSession(
        { ...minimalPayload, allowed_payment_method_types: ["sunbit"] },
        config,
      ),
    ).rejects.toThrow(/sunbit/);
    expect(checkoutSessionsCreate).not.toHaveBeenCalled();
  });
});

describe("checkoutSessionPayloadSchema unknown keys", () => {
  it("strips unknown keys from the payload, cart items, feature flags and customization", () => {
    const parsed = checkoutSessionPayloadSchema.parse({
      product_cart: [{ product_id: "p", quantity: 1, extra_item: 1 }],
      extra_top: 2,
      feature_flags: { extra_flag: true },
      customization: { extra_custom: "c" },
    });

    expect(parsed).not.toHaveProperty("extra_top");
    expect(parsed.product_cart[0]).not.toHaveProperty("extra_item");
    expect(parsed.feature_flags).not.toHaveProperty("extra_flag");
    expect(parsed.customization).not.toHaveProperty("extra_custom");
  });

  it("validates addon quantity bounds as nullable non-negative integers", () => {
    const withBounds = (min: unknown, max: unknown) =>
      checkoutSessionPayloadSchema.safeParse({
        product_cart: [
          {
            product_id: "p",
            quantity: 1,
            addons: [
              {
                addon_id: "a",
                quantity: 1,
                min_quantity: min,
                max_quantity: max,
              },
            ],
          },
        ],
      }).success;

    expect(withBounds(0, 10)).toBe(true);
    expect(withBounds(null, null)).toBe(true);
    expect(withBounds(1.5, 10)).toBe(false);
    expect(withBounds(-1, 10)).toBe(false);
  });
});
