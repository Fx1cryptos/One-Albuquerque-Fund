"use server";
import { query, limit } from "../../lib/db";
import { requireMember } from "../../lib/member";
import { donationAmount, giftSchedule, intervals } from "../../lib/giving";
import { stripe, sandbox, sandboxReady } from "../../lib/payments";
import { field } from "../../lib/rules";

import { redirect } from "next/navigation";
export async function checkout(_: string, d: FormData) {
  const m = await requireMember();
  if (!sandboxReady()) return "Test checkout is not configured.";
  const campaign = field(d, "campaign", 64),
    frequency = intervals.find((i) => i === d.get("frequency"));
  if (!frequency) return "Invalid frequency.";
  let cents;
  try {
    cents = donationAmount(field(d, "amount", 10));
  } catch {
    return "Enter a USD amount between $1 and $999,999.99.";
  }
  if (!(await limit("giving:" + m.id, 10))) return "Please try again later.";
  let schedule;
  try {
    schedule = giftSchedule(
      frequency,
      String(d.get("start") || ""),
      String(d.get("end") || ""),
      d.get("tuesday") === "on",
    );
  } catch (e) {
    return e instanceof Error ? e.message : "Invalid schedule.";
  }
  const id = field(d, "requestId", 36);
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))
    return "Reload this giving form.";
  const rows = await query(
    "with c as(select slug,title from campaigns where slug=$1 and state='Open'),g as(insert into gifts(id,owner_id,campaign,cents,frequency,anonymous,marketing,start_epoch,end_epoch) select $2,$3,slug,$4,$5,$6,($7::boolean and not exists(select 1 from suppressions where email=lower($8))),$9,$10 from c on conflict(id) do update set id=excluded.id where gifts.owner_id=excluded.owner_id and gifts.status='Pending' and gifts.campaign=excluded.campaign and gifts.cents=excluded.cents and gifts.frequency=excluded.frequency and gifts.start_epoch is not distinct from excluded.start_epoch and gifts.end_epoch is not distinct from excluded.end_epoch and gifts.created_at>now()-interval '12 hours' returning id) select title from c,g",
    [
      campaign,
      id,
      m.id,
      cents,
      frequency,
      d.get("anonymous") === "on",
      d.get("marketing") === "on",
      m.email,
      schedule.start,
      schedule.end,
    ],
  );
  if (!rows.length) return "This campaign is not accepting gifts.";
  let url;
  try {
    url = await sandbox.checkout({
      id,
      title: rows[0].title,
      cents,
      frequency,
      email: m.email,
      start: schedule.start,
    });
  } catch {
    return "Test checkout could not start. No payment has been recorded.";
  }
  redirect(url);
}
export async function cancel(d: FormData) {
  const m = await requireMember(),
    id = field(d, "id", 36);
  const r = (
    await query(
      "select subscription from gifts where id=$1 and owner_id=$2 and subscription is not null and status<>'Cancelled'",
      [id, m.id],
    )
  )[0];
  if (!r) throw Error("Subscription unavailable");
  await sandbox.cancel(r.subscription);
  await query(
    "with g as(update gifts set status='Cancelled' where id=$1 and owner_id=$2 returning id) insert into gift_outbox(gift,event,kind) select id,'cancel:'||id,'Cancellation confirmation' from g on conflict do nothing",
    [id, m.id],
  );
  redirect("/account/giving");
}

export async function manageMethod(d: FormData) {
  const m = await requireMember(),
    g = (
      await query(
        "select subscription from gifts where id=$1 and owner_id=$2 and subscription is not null",
        [field(d, "id", 36), m.id],
      )
    )[0];
  if (!g) throw Error("No subscription available.");
  const client = stripe(),
    sub = await client.subscriptions.retrieve(g.subscription);
  if (sub.livemode || typeof sub.customer !== "string")
    throw Error("Test subscription required.");
  const portal = await client.billingPortal.sessions.create({
    customer: sub.customer,
    flow_data: { type: "payment_method_update" },
    return_url: "https://onealbuquerquefund.com/account/giving",
  });
  redirect(portal.url);
}
