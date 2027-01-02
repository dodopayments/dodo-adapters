import { describe, it, expect, vi } from "vitest";
import { handleWebhookPayload } from "./webhook";
import type { WebhookHandlerConfig } from "./webhook";
import type { WebhookPayload } from "../schemas/webhook";

describe("handleWebhookPayload", () => {
  it("should call onPayload for any event type", async () => {
    const onPayload = vi.fn().mockResolvedValue(undefined);
    const config: WebhookHandlerConfig = {
      webhookKey: "wh_123",
      onPayload,
    };
    const payload: WebhookPayload = { type: "payment.succeeded" } as any;

    await handleWebhookPayload(payload, config);

    expect(onPayload).toHaveBeenCalledWith(payload);
  });

  const eventHandlerMap: [string, keyof WebhookHandlerConfig][] = [
    ["payment.succeeded", "onPaymentSucceeded"],
    ["payment.failed", "onPaymentFailed"],
    ["payment.processing", "onPaymentProcessing"],
    ["payment.cancelled", "onPaymentCancelled"],
    ["refund.succeeded", "onRefundSucceeded"],
    ["refund.failed", "onRefundFailed"],
    ["dispute.opened", "onDisputeOpened"],
    ["dispute.expired", "onDisputeExpired"],
    ["dispute.accepted", "onDisputeAccepted"],
    ["dispute.cancelled", "onDisputeCancelled"],
    ["dispute.challenged", "onDisputeChallenged"],
    ["dispute.won", "onDisputeWon"],
    ["dispute.lost", "onDisputeLost"],
    ["subscription.active", "onSubscriptionActive"],
    ["subscription.on_hold", "onSubscriptionOnHold"],
    ["subscription.renewed", "onSubscriptionRenewed"],
    ["subscription.plan_changed", "onSubscriptionPlanChanged"],
    ["subscription.cancelled", "onSubscriptionCancelled"],
    ["subscription.failed", "onSubscriptionFailed"],
    ["subscription.expired", "onSubscriptionExpired"],
    ["subscription.updated", "onSubscriptionUpdated"],
    ["subscription.paused", "onSubscriptionPaused"],
    ["subscription.unpaused", "onSubscriptionUnpaused"],
    ["subscription.update_payment_method", "onSubscriptionUpdatePaymentMethod"],
    ["subscription.past_due", "onSubscriptionPastDue"],
    [
      "subscription.payment_method_inactive",
      "onSubscriptionPaymentMethodInactive",
    ],
    ["subscription.upcoming_resume", "onSubscriptionUpcomingResume"],
    ["subscription.reactivated", "onSubscriptionReactivated"],
    ["invoice.finalized", "onInvoiceFinalized"],
    ["invoice.sent", "onInvoiceSent"],
    ["invoice.paid", "onInvoicePaid"],
    ["invoice.payment_failed", "onInvoicePaymentFailed"],
    ["invoice.past_due", "onInvoicePastDue"],
    ["invoice.reopened", "onInvoiceReopened"],
    ["invoice.voided", "onInvoiceVoided"],
    ["invoice.marked_uncollectable", "onInvoiceMarkedUncollectable"],
    ["license_key.created", "onLicenseKeyCreated"],
    ["abandoned_checkout.detected", "onAbandonedCheckoutDetected"],
    ["abandoned_checkout.recovered", "onAbandonedCheckoutRecovered"],
    ["dunning.started", "onDunningStarted"],
    ["dunning.recovered", "onDunningRecovered"],
    ["credit.added", "onCreditAdded"],
    ["credit.deducted", "onCreditDeducted"],
    ["credit.expired", "onCreditExpired"],
    ["credit.rolled_over", "onCreditRolledOver"],
    ["credit.rollover_forfeited", "onCreditRolloverForfeited"],
    ["credit.overage_charged", "onCreditOverageCharged"],
    ["credit.overage_reset", "onCreditOverageReset"],
    ["credit.manual_adjustment", "onCreditManualAdjustment"],
    ["credit.balance_low", "onCreditBalanceLow"],
    ["credit.auto_top_up.succeeded", "onCreditAutoTopUpSucceeded"],
    ["credit.auto_top_up.failed", "onCreditAutoTopUpFailed"],
    ["checkout_session.blocked", "onCheckoutSessionBlocked"],
    ["checkout_session.created", "onCheckoutSessionCreated"],
    ["checkout_session.updated", "onCheckoutSessionUpdated"],
    ["checkout_session.expired", "onCheckoutSessionExpired"],
    ["customer.created", "onCustomerCreated"],
    ["customer.updated", "onCustomerUpdated"],
    ["product.created", "onProductCreated"],
    ["product.updated", "onProductUpdated"],
    ["discount.created", "onDiscountCreated"],
    ["discount.updated", "onDiscountUpdated"],
    ["discount.deleted", "onDiscountDeleted"],
    ["entitlement_grant.created", "onEntitlementGrantCreated"],
    ["entitlement_grant.delivered", "onEntitlementGrantDelivered"],
    ["entitlement_grant.failed", "onEntitlementGrantFailed"],
    ["entitlement_grant.revoked", "onEntitlementGrantRevoked"],
    ["payout.created", "onPayoutCreated"],
    ["payout.on_hold", "onPayoutOnHold"],
    ["payout.in_progress", "onPayoutInProgress"],
    ["payout.failed", "onPayoutFailed"],
    ["payout.success", "onPayoutSuccess"],
  ];

  it.each(eventHandlerMap)(
    "should call %s handler for %s event",
    async (eventType, handlerName) => {
      const handler = vi.fn().mockResolvedValue(undefined);
      const config = {
        webhookKey: "wh_123",
        [handlerName]: handler,
      };
      const payload = { type: eventType } as any;

      await handleWebhookPayload(payload, config as WebhookHandlerConfig);

      expect(handler).toHaveBeenCalledWith(payload);
      expect(handler).toHaveBeenCalledTimes(1);
    },
  );

  it("should call both onPayload and specific event handler", async () => {
    const onPayload = vi.fn().mockResolvedValue(undefined);
    const onPaymentSucceeded = vi.fn().mockResolvedValue(undefined);
    const config: WebhookHandlerConfig = {
      webhookKey: "wh_123",
      onPayload,
      onPaymentSucceeded,
    };
    const payload: WebhookPayload = { type: "payment.succeeded" } as any;

    await handleWebhookPayload(payload, config);

    expect(onPayload).toHaveBeenCalledWith(payload);
    expect(onPaymentSucceeded).toHaveBeenCalledWith(payload);
  });

  it("should not throw if no handler is provided", async () => {
    const config: WebhookHandlerConfig = {
      webhookKey: "wh_123",
    };
    const payload: WebhookPayload = { type: "payment.succeeded" } as any;

    await expect(
      handleWebhookPayload(payload, config),
    ).resolves.toBeUndefined();
  });

  it("should not call other handlers", async () => {
    const onPaymentSucceeded = vi.fn().mockResolvedValue(undefined);
    const onPaymentFailed = vi.fn().mockResolvedValue(undefined);
    const config: WebhookHandlerConfig = {
      webhookKey: "wh_123",
      onPaymentSucceeded,
      onPaymentFailed,
    };
    const payload: WebhookPayload = { type: "payment.succeeded" } as any;

    await handleWebhookPayload(payload, config);

    expect(onPaymentSucceeded).toHaveBeenCalledWith(payload);
    expect(onPaymentSucceeded).toHaveBeenCalledTimes(1);
    expect(onPaymentFailed).not.toHaveBeenCalled();
  });
});

describe("handleWebhookPayload with context", () => {
  const mockContext = {
    userId: "user_123",
    dbTransaction: vi.fn(),
  };

  it("should call handler with context as first parameter when context provided", async () => {
    const onPaymentSucceeded = vi.fn().mockResolvedValue(undefined);
    const config: WebhookHandlerConfig<typeof mockContext> = {
      webhookKey: "wh_123",
      onPaymentSucceeded,
    };
    const payload: WebhookPayload = { type: "payment.succeeded" } as any;

    await handleWebhookPayload(payload, config, mockContext);

    expect(onPaymentSucceeded).toHaveBeenCalledWith(mockContext, payload);
  });

  it("should call handler with only payload when no context provided", async () => {
    const onPaymentSucceeded = vi.fn().mockResolvedValue(undefined);
    const config: WebhookHandlerConfig<void> = {
      webhookKey: "wh_123",
      onPaymentSucceeded,
    };
    const payload: WebhookPayload = { type: "payment.succeeded" } as any;

    await handleWebhookPayload(payload, config);

    expect(onPaymentSucceeded).toHaveBeenCalledWith(payload);
    expect(onPaymentSucceeded).toHaveBeenCalledTimes(1);
  });

  it("should call both onPayload and event handler with context", async () => {
    const onPayload = vi.fn().mockResolvedValue(undefined);
    const onPaymentSucceeded = vi.fn().mockResolvedValue(undefined);
    const config: WebhookHandlerConfig<typeof mockContext> = {
      webhookKey: "wh_123",
      onPayload,
      onPaymentSucceeded,
    };
    const payload: WebhookPayload = { type: "payment.succeeded" } as any;

    await handleWebhookPayload(payload, config, mockContext);

    expect(onPayload).toHaveBeenCalledWith(mockContext, payload);
    expect(onPaymentSucceeded).toHaveBeenCalledWith(mockContext, payload);
  });

  it("should pass same context instance to all handlers", async () => {
    const receivedContexts: unknown[] = [];
    const onPayload = vi.fn(async (ctx) => {
      receivedContexts.push(ctx);
    });
    const onPaymentSucceeded = vi.fn(async (ctx) => {
      receivedContexts.push(ctx);
    });

    const config: WebhookHandlerConfig<typeof mockContext> = {
      webhookKey: "wh_123",
      onPayload,
      onPaymentSucceeded,
    };
    const payload: WebhookPayload = { type: "payment.succeeded" } as any;

    await handleWebhookPayload(payload, config, mockContext);

    expect(receivedContexts).toHaveLength(2);
    expect(receivedContexts[0]).toBe(mockContext);
    expect(receivedContexts[1]).toBe(mockContext);
  });
});
