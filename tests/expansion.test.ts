import test from "node:test";
import assert from "node:assert/strict";
import { donationAmount, giftSchedule, givingTuesday } from "../lib/giving.ts";
import { permits, kinds } from "../lib/permissions.ts";
import { code, validStep } from "../lib/totp.ts";
import { publicEvent } from "../lib/measurement.ts";
import { settlement } from "../lib/settlement.ts";
import { approvedUrl } from "../lib/sites.ts";
test("annual GivingTuesday is the Tuesday after the fourth Thursday", () => {
  assert.equal(givingTuesday(2025), "2025-12-02");
  assert.equal(givingTuesday(2026), "2026-12-01");
  assert.equal(givingTuesday(2027), "2027-11-30");
});
test("recurring schedule validates real dates, end after start and optional weekly Tuesday", () => {
  const now = Date.parse("2026-11-01T00:00Z");
  const s = giftSchedule("week", "2026-11-05", "2027-01-01", true, now);
  assert.equal(
    new Date(s.start! * 1000).toISOString(),
    "2026-11-10T12:00:00.000Z",
  );
  for (const args of [
    ["month", "2026-11-32", "", false],
    ["once", "2026-11-10", "", false],
    ["week", "2026-11-12", "2026-11-11", false],
    ["month", "", "", true],
  ] as const)
    assert.throws(() => giftSchedule(args[0], args[1], args[2], args[3], now));
});
test("giving amount rules and paid invoice recognition", () => {
  assert.equal(donationAmount("123.45"), 12345);
  for (const v of ["0", "-2", "1e4", "4.009"])
    assert.throws(() => donationAmount(v));
  const i = {
    status: "paid",
    id: "in_test",
    amount_paid: 1000,
    currency: "usd",
    parent: {
      subscription_details: {
        subscription: "sub_test",
        metadata: { gift: "gift" },
      },
    },
  };
  assert.equal(settlement("invoice.paid", i)?.payment, "in_test");
  assert.equal(
    settlement("invoice.paid", { ...i, paid_out_of_band: true }),
    null,
  );
  assert.equal(
    settlement("checkout.session.completed", {
      mode: "subscription",
      currency: "usd",
    }),
    null,
  );
});
test("least privilege, scope and explicit owner", () => {
  for (const r of [
    "READ_ONLY_AUDITOR",
    "FINANCE_MANAGER",
    "EVENT_MANAGER",
    "EXECUTIVE_DIRECTOR",
    "unknown",
    "constructor",
  ])
    assert.equal(permits(r, "team"), false);
  assert.equal(permits("SUPER_ADMIN", "team"), true);
  assert.equal(permits("FINANCE_MANAGER", "approve"), false);
  assert.deepEqual(kinds("GRANT_REVIEWER"), ["Grant"]);
  assert.deepEqual(kinds("EVENT_MANAGER"), ["Event"]);
});
test("TOTP RFC 6238 SHA-1 vector truncated to six digits; stale token rejected", () => {
  const s = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  assert.equal(code(s, 1), "287082");
  assert.equal(validStep(s, "287082", 59000), 1);
  assert.equal(validStep(s, "287082", 600000), null);
});
test("analytics emits only allowlisted public campaign and event identifiers", () => {
  assert.deepEqual(publicEvent("/donate/general", "campaign_view"), {
    name: "campaign_view",
    params: { campaign_id: "general" },
  });
  for (const p of [
    "/admin",
    "/account/giving",
    "/donate/general?email=private",
    "/donate/some-person",
  ])
    assert.equal(publicEvent(p, "campaign_view"), null);
  assert.equal(publicEvent("/donate/general", "payment:12"), null);
});
test("authorized URLs cannot change schemes, domains or include credentials", () => {
  assert.equal(
    approvedUrl("previous", "https://onealbuquerquefund.org/"),
    "https://onealbuquerquefund.org/",
  );
  for (const url of [
    "https://example.invalid/",
    "http://onealbuquerquefund.org/",
    "https://user@onealbuquerquefund.org",
  ])
    assert.throws(() => approvedUrl("previous", url));
});
