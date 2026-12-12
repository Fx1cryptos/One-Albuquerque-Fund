import test from "node:test";
import assert from "node:assert/strict";
import { invoiceLine } from "../lib/rules.ts";
test("invoice amounts preserve decimal cents across quantities", () => {
  assert.deepEqual(invoiceLine("19.99", "3"), {
    cents: 1999,
    qty: 3,
    total: 5997,
  });
  assert.equal(invoiceLine("0.1", "7").total, 70);
});
test("reject invalid and out-of-range financial input", () => {
  for (const [p, q] of [
    ["1.009", "1"],
    ["-1", "2"],
    ["12", "0"],
    ["12", "1.5"],
    ["1e4", "1"],
    ["1000000", "1"],
  ])
    assert.throws(() => invoiceLine(p, q));
});
