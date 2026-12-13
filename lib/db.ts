import "server-only";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
type Row = Record<string, string>;
type Store = {
  query: (sql: string, args?: unknown[]) => Promise<{ rows: Row[] }>;
};
import { readFile } from "node:fs/promises";
import path from "node:path";
async function connect(): Promise<Store> {
  let db: Store;
  if (process.env.DATABASE_URL) {
    db = new Pool({ connectionString: process.env.DATABASE_URL }) as Store;
  } else {
    if (
      process.env.NODE_ENV === "production" &&
      process.env.LOCAL_PREVIEW !== "1"
    )
      throw Error("Database configuration required");
    db = new PGlite(process.env.HUB_LOCAL_DATA_DIR || ".hub-data") as Store;
  }
  if (!process.env.DATABASE_URL)
    for (const file of [
      "001-foundation.sql",
      "002-operations.sql",
      "003-governance.sql",
      "004-campaigns.sql",
      "005-intelligence.sql",
      "009-access.sql",
    ]) {
      if (
        file === "002-operations.sql" &&
        (await db.query("select to_regclass('public.governance') as migrated"))
          .rows[0].migrated
      )
        continue;
      await (db as unknown as PGlite).exec(
        await readFile(path.join(process.cwd(), "db", file), "utf8"),
      );
    }
  return db;
}
const g = globalThis as typeof globalThis & { hubDb?: Promise<Store> };
export async function query(sql: string, args: unknown[] = []) {
  const db = await (g.hubDb ??= connect().catch((e) => {
    delete g.hubDb;
    throw e;
  }));
  return (await db.query(sql, args)).rows;
}
export async function limit(key: string, max: number) {
  const rows = await query(
    "insert into limits values($1,1,now()+interval '10 minutes') on conflict(key) do update set used=case when limits.until_at<=now() then 1 else limits.used+1 end,until_at=case when limits.until_at<=now() then now()+interval '10 minutes' else limits.until_at end where limits.until_at<=now() or limits.used<$2 returning used",
    [key, max],
  );
  return !!rows.length;
}
