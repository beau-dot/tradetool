import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "@db/schema";
import * as relations from "@db/relations";

const fullSchema = { ...schema, ...relations };

const client = new Database("./data/tradetool.db");
client.pragma("journal_mode = WAL");

export const db = drizzle(client, { schema: fullSchema });

export function getDb() {
  return db;
}
