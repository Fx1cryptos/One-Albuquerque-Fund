import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { createHmac } from "node:crypto";
import { keyword, verifySms } from "../lib/sms.ts";
test("SMS adapter verifies form integrity and respects opt-out keywords", () => {
  const url = "https://example.invalid/api/sms",
    form = new URLSearchParams({ From: "+15055550123", Body: "STOP" }),
    signature = createHmac("sha1", "fixture")
      .update(url + "BodySTOPFrom+15055550123")
      .digest("base64");
  assert.ok(verifySms(url, form, signature, "fixture"));
  form.set("Body", "HELP");
  assert.ok(!verifySms(url, form, signature, "fixture"));
  assert.equal(keyword(" stop "), "STOP");
  assert.equal(keyword("help"), "HELP");
});
test("weekly Mountain schedule locks one draft; segment, positive channel consent and blocks apply independently", async () => {
  const db = new PGlite();
  try {
    for (const file of (await readdir("db"))
      .filter((x) => x.endsWith(".sql"))
      .sort())
      await db.exec(await readFile("db/" + file, "utf8"));
    const count = async (sql: string) =>
      (await db.query<{ n: number }>(sql)).rows[0].n;
    const run = (time: string) =>
      count(`select prepare_reports('${time}','fixture') n`);
    assert.equal(await run("2026-12-15 16:00Z"), 0);
    await db.exec(
      `update schedules set enabled=true where name='Tuesday Giving';insert into contacts(email,name,phone,kind,source) values('a@example.invalid','Person','+15055550123','Member','CSV')`,
    );
    assert.equal(await count("select count(*)::int n from eligible('')"), 0);
    await db.exec(
      `update contacts set consent='Granted';insert into permissions_log(contact,channel,address,allowed,evidence,actor) values(1,'Email','a@example.invalid',true,'fixture','test'),(1,'SMS','+15055550123',true,'fixture','test')`,
    );
    assert.equal(
      await count("select count(*)::int n from eligible('Member')"),
      2,
    );
    assert.equal(
      await count("select count(*)::int n from eligible('Other')"),
      0,
    );
    await db.exec(
      "insert into sms_blocks(phone,reason) values('+15055550123','STOP')",
    );
    assert.equal(await run("2026-12-14 16:00Z"), 0);
    assert.equal(await run("2026-12-15 15:59Z"), 0);
    assert.equal(await run("2026-12-15 16:00Z"), 1);
    assert.equal(await run("2026-12-15 18:00Z"), 0);
    assert.deepEqual((await db.query("select channel from recipients")).rows, [
      { channel: "Email" },
    ]);
    await db.exec(
      "insert into suppressions(email,source) values('a@example.invalid','Bounce')",
    );
    assert.equal(await count("select count(*)::int n from eligible('')"), 0);
  } finally {
    await db.close();
  }
});
