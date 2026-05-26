import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { TRPCError } from "@trpc/server";
import { SignJWT, jwtVerify } from "jose";
import { findUserByEmail, createUser } from "./queries/users";
import { getDb } from "./queries/connection";
import { eq } from "drizzle-orm";
import * as schema from "@db/schema";

const JWT_SECRET = new TextEncoder().encode(
  process.env.APP_SECRET ?? "tradetool-local-secret-key-change-in-prod"
);

async function hashPassword(password: string): Promise<string> {
  const msg = new TextEncoder().encode(password + "tradetool-salt-v1");
  const buf = await crypto.subtle.digest("SHA-256", msg);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function signToken(userId: number, email: string): Promise<string> {
  return new SignJWT({ sub: String(userId), email })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .setIssuedAt()
    .sign(JWT_SECRET);
}

export async function verifyLocalToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, { clockTolerance: 60 });
    const userId = parseInt(payload.sub ?? "0");
    if (!userId) return null;
    return getDb().query.users.findFirst({
      where: eq(schema.users.id, userId),
    });
  } catch {
    return null;
  }
}

export const localAuthRouter = createRouter({
  register: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().min(1).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const existing = await findUserByEmail(input.email);
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "Email already registered" });
      }

      const passwordHash = await hashPassword(input.password);
      const user = await createUser({
        email: input.email,
        name: input.name ?? input.email.split("@")[0],
        passwordHash,
        role: "user",
      });

      const token = await signToken(user.id, user.email ?? "");
      return { token, user: { id: user.id, email: user.email ?? "", name: user.name, role: user.role } };
    }),

  login: publicQuery
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const user = await findUserByEmail(input.email);
      if (!user || !user.passwordHash) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });
      }

      const hash = await hashPassword(input.password);
      if (hash !== user.passwordHash) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });
      }

      const token = await signToken(user.id, user.email ?? "");
      return { token, user: { id: user.id, email: user.email ?? "", name: user.name, role: user.role } };
    }),

  me: publicQuery.query(async ({ ctx }) => {
    const authHeader = ctx.req.headers.get("x-local-auth-token");
    if (!authHeader) return null;
    const user = await verifyLocalToken(authHeader);
    if (!user) return null;
    return { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar };
  }),
});
