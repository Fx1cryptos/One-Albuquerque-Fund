"use server";
import { requireMember } from "../../../lib/member";
import { query } from "../../../lib/db";
import { revalidatePath } from "next/cache";
export async function unsubscribe() {
  const m = await requireMember();
  await query(
    "with s as(insert into suppressions(email,source) values(lower($1),'Donor request') on conflict do nothing),c as(update contacts set consent='Suppressed' where lower(email)=lower($1)),g as(update gifts set marketing=false where owner_id=$2) insert into audit(actor,action,record) values($2,'withdraw fundraising consent',$2)",
    [m.email, m.id],
  );
  revalidatePath("/account/giving");
}
