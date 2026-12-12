"use server";
import { staff } from "../../../../lib/auth";
import { query } from "../../../../lib/db";
import { field, invoiceLine } from "../../../../lib/rules";
import { revalidatePath } from "next/cache";
export async function line(d: FormData) {
  const u = await staff("finance"),
    id = field(d, "id", 16),
    { cents, qty } = invoiceLine(field(d, "price", 10), field(d, "qty", 4));
  await query(
    "with locked as (update invoices set extra_cents=extra_cents+($3::int*$4::bigint) where id=$1 and state='Draft' returning id), l as(insert into invoice_lines(invoice_id,description,qty,unit) select id,$2,$3,$4 from locked returning invoice_id) insert into audit(actor,action,record) select $5,'add invoice line',invoice_id::text from l",
    [id, field(d, "description", 500), qty, cents, u],
  );
  revalidatePath("/admin/invoices/" + id);
}
export async function issue(d: FormData) {
  const u = await staff("approve"),
    id = field(d, "id", 16);
  const changed = await query(
    "with v as(update invoices set state='Approved' where id=$1 and state='Draft' and exists(select 1 from audit where record=$1::text and action='draft invoice') and not exists(select 1 from audit where record=$1::text and action in ('draft invoice','add invoice line') and lower(actor)=lower($2)) returning id) insert into audit(actor,action,record) select $2,'approve invoice',id::text from v returning id",
    [id, u],
  );
  if (!changed.length) throw Error("Independent approval required.");
  revalidatePath("/admin/invoices/" + id);
}

export async function payment(d: FormData) {
  const u = await staff("finance"),
    id = field(d, "id", 16),
    { cents } = invoiceLine(field(d, "amount", 10), "1");
  if (cents <= 0) throw Error("Enter a positive payment.");
  const rows = await query(
    "with i as(update invoices set paid_cents=paid_cents+$2::bigint,state=case when paid_cents+$2::bigint=unit::bigint*qty+extra_cents then 'Paid' else 'Partially paid' end where id=$1 and state in ('Approved','Partially paid') and paid_cents+$2::bigint<=unit::bigint*qty+extra_cents returning id),p as(insert into invoice_payments(invoice_id,cents,reference,actor) select id,$2,$3,$4 from i returning invoice_id) insert into audit(actor,action,record) select $4,'record payment',invoice_id::text from p returning id",
    [id, cents, field(d, "reference", 120), u],
  );
  if (!rows.length)
    throw Error("Payment exceeds balance or invoice is not open.");
  revalidatePath("/admin/invoices/" + id);
}
