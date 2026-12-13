import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { ownerSlot } from "../lib/bootstrap.ts";
test("both owner bindings require verified email and matching immutable subject", () => {
  const env = {
    SUPER_ADMIN_BOOTSTRAP_EMAIL: "a@example.invalid",
    SUPER_ADMIN_GOOGLE_SUB: "one",
    SECOND_ADMIN_BOOTSTRAP_EMAIL: "b@example.invalid",
    SECOND_ADMIN_GOOGLE_SUB: "two",
  };
  assert.equal(ownerSlot("a@example.invalid", "one", true, env), 1);
  assert.equal(ownerSlot("b@example.invalid", "two", true, env), 2);
  assert.equal(ownerSlot("b@example.invalid", "one", true, env), null);
  assert.equal(ownerSlot("a@example.invalid", "one", false, env), null);
});
test("browser roles see no Hub rows; two distinct owners required for changes", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      "create role hub_runtime;create role visitor;create role anon;create role authenticated;",
    );
    for (const file of (await readdir("db"))
      .filter((x) => x.endsWith(".sql"))
      .sort())
      await db.exec(await readFile("db/" + file, "utf8"));
    await db.exec(
      `insert into members(id,email,name) select x,x||'@example.invalid',x from unnest(array['one','two','three']) x;insert into staff_roles values('one','SUPER_ADMIN',true,1),('two','SUPER_ADMIN',true,2); grant select on all tables in schema public to visitor;set role visitor;`,
    );
    const tables = await db.query<{ tablename: string }>(
      "select tablename from pg_tables where schemaname='public'",
    );
    assert.equal(
      (
        await db.query<{ n: number }>(
          "select count(*)::int n from pg_tables where schemaname='public' and not rowsecurity",
        )
      ).rows[0].n,
      0,
    );
    for (const { tablename } of tables.rows)
      assert.deepEqual(
        (await db.query("select * from " + tablename)).rows,
        [],
        tablename,
      );
    await db.exec("reset role;set role hub_runtime;");
    await db.exec(
      `insert into governance(kind,target,proposal,maker) values('Role','three','CONTENT_EDITOR','one'),('Stripe test','general','acct_synthetic','two')`,
    );
    await assert.rejects(db.exec("select decide_change(1,'one',true)"));
    await assert.rejects(db.exec("select decide_change(1,'three',true)"));
    await db.exec(
      "select decide_change(1,'two',true);select decide_change(2,'one',true);",
    );
    assert.deepEqual(
      (await db.query("select role from staff_roles where subject='three'"))
        .rows,
      [{ role: "CONTENT_EDITOR" }],
    );
    await assert.rejects(db.exec("select decide_change(1,'two',true)"));
    await assert.rejects(db.exec("delete from audit"));
  } finally {
    await db.close();
  }
});
