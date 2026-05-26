// Types-only file for frontend imports
// This prevents the frontend bundle from including server-side code

import type { initTRPC } from "@trpc/server";
import type { appRouter } from "../api/router";

export type AppRouter = typeof appRouter;
