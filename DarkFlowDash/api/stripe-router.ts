import { z } from "zod";
import { createRouter, publicQuery, authedQuery } from "./middleware";
import { TRPCError } from "@trpc/server";
import { getUserWithSubscription, createSubscription, updateSubscriptionByStripeId } from "./queries/subscriptions";

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY ?? "";
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";

const PRICE_IDS: Record<string, string> = {
  scalper: process.env.STRIPE_SCALPER_PRICE_ID ?? "",
  whale: process.env.STRIPE_WHALE_PRICE_ID ?? "",
};

interface StripeSession {
  url: string;
  id: string;
  client_reference_id: string;
  customer: string;
  subscription: string;
}

interface StripeSubscription {
  id: string;
  status: string;
  current_period_end: number;
  items: { data: Array<{ price: { id: string } }> };
}

async function stripeFetch<T = unknown>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
      ...opts?.headers,
    },
  });
  const data = (await res.json()) as { error?: { message: string } } & T;
  if (!res.ok) throw new Error((data as { error?: { message: string } }).error?.message ?? "Stripe error");
  return data;
}

export const stripeRouter = createRouter({
  prices: publicQuery.query(() => {
    return [
      { tier: "scalper" as const, priceId: PRICE_IDS.scalper, amount: 4900, label: "$49/mo" },
      { tier: "whale" as const, priceId: PRICE_IDS.whale, amount: 14900, label: "$149/mo" },
    ];
  }),

  createCheckout: authedQuery
    .input(z.object({ tier: z.enum(["scalper", "whale"]), successUrl: z.string(), cancelUrl: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!STRIPE_SECRET_KEY || STRIPE_SECRET_KEY.includes("your_stripe")) {
        throw new TRPCError({ code: "NOT_IMPLEMENTED", message: "Stripe is not configured. Add your STRIPE_SECRET_KEY to .env" });
      }
      const priceId = PRICE_IDS[input.tier];
      if (!priceId) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid tier" });

      const params = new URLSearchParams();
      params.append("mode", "subscription");
      params.append("line_items[0][price]", priceId);
      params.append("line_items[0][quantity]", "1");
      params.append("success_url", input.successUrl);
      params.append("cancel_url", input.cancelUrl);
      params.append("client_reference_id", String(ctx.user.id));
      params.append("customer_email", ctx.user.email ?? "");

      const session = await stripeFetch<StripeSession>("/checkout/sessions", {
        method: "POST",
        body: params.toString(),
      });

      return { url: session.url };
    }),

  createPortal: authedQuery
    .input(z.object({ returnUrl: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!STRIPE_SECRET_KEY || STRIPE_SECRET_KEY.includes("your_stripe")) {
        throw new TRPCError({ code: "NOT_IMPLEMENTED", message: "Stripe is not configured" });
      }
      const userWithSub = await getUserWithSubscription(ctx.user.id);
      const customerId = userWithSub?.subscription?.stripeCustomerId;
      if (!customerId) throw new TRPCError({ code: "BAD_REQUEST", message: "No subscription found" });

      const params = new URLSearchParams();
      params.append("customer", customerId);
      params.append("return_url", input.returnUrl);

      const session = await stripeFetch<{ url: string }>("/billing_portal/sessions", {
        method: "POST",
        body: params.toString(),
      });

      return { url: session.url };
    }),

  mySubscription: authedQuery.query(async ({ ctx }) => {
    const userWithSub = await getUserWithSubscription(ctx.user.id);
    return userWithSub?.subscription ?? null;
  }),

  webhook: publicQuery
    .input(z.object({ payload: z.string(), signature: z.string() }))
    .mutation(async ({ input }) => {
      if (!STRIPE_WEBHOOK_SECRET) return { received: true };
      try {
        const event = JSON.parse(input.payload) as { type: string; data: { object: Record<string, unknown> } };
        if (event.type === "checkout.session.completed") {
          const session = event.data.object as unknown as StripeSession;
          const userId = parseInt(session.client_reference_id);
          const subId = session.subscription;
          const subData = await stripeFetch<StripeSubscription>(`/subscriptions/${subId}`);
          const tier = subData.items.data[0]?.price?.id === PRICE_IDS.whale ? "whale" : "scalper";
          await createSubscription({
            userId,
            tier,
            status: "active",
            stripeCustomerId: session.customer,
            stripeSubscriptionId: subId,
            currentPeriodEnd: new Date(subData.current_period_end * 1000),
          });
        }
        if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
          const sub = event.data.object as unknown as StripeSubscription;
          await updateSubscriptionByStripeId(sub.id, {
            status: sub.status === "active" ? "active" : sub.status === "canceled" ? "canceled" : "past_due",
            currentPeriodEnd: new Date(sub.current_period_end * 1000),
          });
        }
        return { received: true };
      } catch {
        return { received: true };
      }
    }),
});
