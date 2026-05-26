import { z } from "zod";
import { createRouter, publicQuery, authedQuery } from "./middleware";
import { getAllIndicators, getIndicatorsForUserTier } from "./queries/indicators";
import { getUserWithSubscription } from "./queries/subscriptions";

export const indicatorsRouter = createRouter({
  list: publicQuery.query(async () => {
    return getAllIndicators();
  }),

  myIndicators: authedQuery.query(async ({ ctx }) => {
    const userWithSub = await getUserWithSubscription(ctx.user.id);
    const tier = userWithSub?.subscription?.tier ?? null;
    return getIndicatorsForUserTier(tier);
  }),

  byTier: publicQuery
    .input(z.object({ tier: z.enum(["paper", "scalper", "whale"]) }))
    .query(async ({ input }) => {
      const { getIndicatorsByTier } = await import("./queries/indicators");
      return getIndicatorsByTier(input.tier);
    }),
});
