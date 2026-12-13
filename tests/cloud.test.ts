import { test } from "node:test";
import assert from "node:assert/strict";
import { askCloud } from "../lib/cloud.ts";
test("cloud gateway binds service identity to HTTPS origin and offers no tools", async () => {
  let calls = 0;
  const transport: typeof fetch = async (_, init) => {
    calls++;
    assert.equal(init?.redirect, "error");
    assert.equal(
      new Headers(init?.headers).get("authorization"),
      "Bearer fixture",
    );
    assert.deepEqual(JSON.parse(String(init?.body)).tools, []);
    return Response.json({ text: "Draft" });
  };
  const auth = async (origin: string) => {
    assert.equal(origin, "https://fixture.run.app");
    return "Bearer fixture";
  };
  assert.equal(
    await askCloud("https://fixture.run.app/draft", "test", auth, transport),
    "Draft",
  );
  await assert.rejects(
    askCloud("http://fixture.run.app", "test", auth, transport),
  );
  await assert.rejects(
    askCloud("https://fixture.run.app", "test", async () => null, transport),
  );
  assert.equal(calls, 1);
});
