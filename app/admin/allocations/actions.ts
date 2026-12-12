"use server";
import { staff } from "../../../lib/auth";
import { requireMember } from "../../../lib/member";
import { field } from "../../../lib/rules";
import { donationAmount } from "../../../lib/giving";
import { query } from "../../../lib/db";
import { revalidatePath } from "next/cache";
export async function partner(d: FormData) {
  const u = await staff("finance"),
    m = await requireMember();
  const r = await query(
    "with p as(insert into beneficiary_partners(name,evidence,maker) select $1,id,$2 from documents where id=$3 and owner_id=$4 returning id) insert into audit(actor,action,record) select $2,'propose partner',id::text from p returning id",
    [field(d, "name", 160), u, field(d, "doc", 36), m.id],
  );
  if (!r.length) throw Error("Private supporting document required.");
  revalidatePath("/admin/allocations");
}
export async function verifyPartner(d: FormData) {
  const u = await staff("approve");
  const r = await query(
    "with p as(update beneficiary_partners set checker=$2 where id=$1 and checker is null and maker<>$2 returning id) insert into audit(actor,action,record) select $2,'verify partner',id::text from p returning id",
    [field(d, "id", 16), u],
  );
  if (!r.length) throw Error("Independent reviewer required.");
  revalidatePath("/admin/allocations");
}
export async function allocation(d: FormData) {
  const u = await staff("finance");
  await query(
    "with a as(insert into allocation_requests(partner,cents,purpose,maker) select id,$2,$3,$4 from beneficiary_partners where id=$1 and checker is not null returning id) insert into audit(actor,action,record) select $4,'prepare community allocation',id::text from a",
    [
      field(d, "partner", 16),
      donationAmount(field(d, "amount", 12)),
      field(d, "purpose", 500),
      u,
    ],
  );
  revalidatePath("/admin/allocations");
}
export async function approveAllocation(d: FormData) {
  const u = await staff("approve");
  const r = await query(
    "with a as(update allocation_requests set checker=$2 where id=$1 and maker<>$2 and checker is null returning id) insert into audit(actor,action,record) select $2,'approve allocation proposal only',id::text from a returning id",
    [field(d, "id", 16), u],
  );
  if (!r.length) throw Error("Independent reviewer required.");
  revalidatePath("/admin/allocations");
}
