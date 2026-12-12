import test from "node:test";
import assert from "node:assert/strict";
import { previewCsv } from "../lib/imports.ts";
test("mapped CSV preserves quoted names and ignores repeated addresses", () => {
  assert.deepEqual(
    previewCsv(
      'Full name,Address\n"Doe, Jane",Jane@example.invalid\nChanged,jane@example.invalid',
      "Address",
      "Full name",
    ),
    {
      records: [{ name: "Doe, Jane", email: "jane@example.invalid" }],
      duplicates: 1,
    },
  );
});
test("invalid rows and ambiguous mappings block preview", () => {
  for (const csv of ["name,email\nJane,wrong", "name,email,email\na,b,c"])
    assert.throws(() => previewCsv(csv, "email", "name"));
});
