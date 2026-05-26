import { eq } from "drizzle-orm";
import * as schema from "@db/schema";
import type { InsertUser } from "@db/schema";
import { getDb } from "./connection";

export async function findUserByEmail(email: string) {
  return getDb().query.users.findFirst({
    where: eq(schema.users.email, email),
  });
}

export async function findUserByUnionId(unionId: string) {
  return getDb().query.users.findFirst({
    where: eq(schema.users.unionId, unionId),
  });
}

export async function findUserById(id: number) {
  return getDb().query.users.findFirst({
    where: eq(schema.users.id, id),
  });
}

export async function createUser(data: InsertUser) {
  const result = getDb().insert(schema.users).values(data).returning().get();
  return result;
}

export async function upsertUser(data: InsertUser) {
  const existing = data.unionId
    ? await findUserByUnionId(data.unionId)
    : null;

  if (existing) {
    await getDb()
      .update(schema.users)
      .set({
        name: data.name ?? existing.name,
        email: data.email ?? existing.email,
        avatar: data.avatar ?? existing.avatar,
        updatedAt: new Date(),
      })
      .where(eq(schema.users.id, existing.id));
    return (await findUserById(existing.id))!;
  }

  return createUser(data);
}
