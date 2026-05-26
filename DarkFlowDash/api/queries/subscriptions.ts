import { eq, and } from "drizzle-orm";
import * as schema from "@db/schema";
import type { InsertSubscription } from "@db/schema";
import { getDb } from "./connection";

export async function getSubscriptionByUserId(userId: number) {
  return getDb().query.subscriptions.findFirst({
    where: and(
      eq(schema.subscriptions.userId, userId),
      eq(schema.subscriptions.status, "active")
    ),
  });
}

export async function createSubscription(data: InsertSubscription) {
  const result = getDb().insert(schema.subscriptions).values(data).returning().get();
  return result;
}

export async function updateSubscriptionByStripeId(
  stripeSubscriptionId: string,
  data: Partial<InsertSubscription>
) {
  await getDb()
    .update(schema.subscriptions)
    .set(data)
    .where(eq(schema.subscriptions.stripeSubscriptionId, stripeSubscriptionId));
}

export async function getUserWithSubscription(userId: number) {
  const user = await getDb().query.users.findFirst({
    where: eq(schema.users.id, userId),
  });
  if (!user) return null;
  const subscription = await getSubscriptionByUserId(userId);
  return { ...user, subscription: subscription ?? null };
}
