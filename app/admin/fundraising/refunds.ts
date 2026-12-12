"use server";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { field } from "../../../lib/rules";
import { stripe } from "../../../lib/payments";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
export async function requestRefund(d: FormData) {
  const u = await staff("finance"),
    id = field(d, "receipt", 16);
  const rows = await query(
    "with r as(insert into refund_requests(id,payment,maker,reason) select $1,id,$3,$4 from gift_ledger where id=$2 and left(payment,3)='pi_' on conflict(payment) do nothing returning id) insert into audit(actor,action,record) select $3,'request test refund',id::text from r returning id",
    [randomUUID(), id, u, field(d, "reason", 300)],
  );
  if (!rows.length) throw Error("Eligible one-time receipt required.");
  revalidatePath("/admin/fundraising");
}
export async function approveRefund(d: FormData) {
  const u = await staff("approve"),
    id = field(d, "id", 36),
    client = stripe();
  const r = (
    await query(
      "with r as(update refund_requests set checker=$2,state='Approved' where id=$1 and lower(maker)<>lower($2) and (state='Requested' or (state='Approved' and checker=$2)) returning id,payment), a as(insert into audit(actor,action,record) select $2,'authorize test refund',id::text from r) select l.payment,l.cents from gift_ledger l join r on r.payment=l.id",
      [id, u],
    )
  )[0];
  if (!r) throw Error("Separate approver required.");
  await client.refunds.create(
    { payment_intent: r.payment, amount: +r.cents, metadata: { request: id } },
    { idempotencyKey: "fund-refund-" + id },
  );
  revalidatePath("/admin/fundraising");
}
