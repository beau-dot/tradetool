import { authRouter } from "./auth-router";
import { localAuthRouter } from "./local-auth-router";
import { stripeRouter } from "./stripe-router";
import { indicatorsRouter } from "./indicators-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  localAuth: localAuthRouter,
  stripe: stripeRouter,
  indicators: indicatorsRouter,
});

export type AppRouter = typeof appRouter;
