import { eq } from "drizzle-orm";
import * as schema from "@db/schema";
import { getDb } from "./connection";

export async function getIndicatorsByTier(tier: string) {
  return getDb().query.indicators.findMany({
    where: eq(schema.indicators.tier, tier as "paper" | "scalper" | "whale"),
  });
}

export async function getAllIndicators() {
  return getDb().query.indicators.findMany();
}

export async function getIndicatorsForUserTier(userTier: string | null) {
  const all = await getAllIndicators();
  const tierOrder = ["paper", "scalper", "whale"];
  const userIdx = userTier ? tierOrder.indexOf(userTier) : -1;
  return all.filter((ind) => {
    const indIdx = tierOrder.indexOf(ind.tier);
    return indIdx <= userIdx;
  });
}
