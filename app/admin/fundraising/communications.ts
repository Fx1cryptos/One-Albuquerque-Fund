"use server";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { field } from "../../../lib/rules";
import { revalidatePath } from "next/cache";
export async function scheduleDraft(d: FormData) {
  const u = await staff("communications"),
    kind = field(d, "kind", 30);
  if (
    ![
      "Preparation",
      "Reminder",
      "Launch",
      "Follow-up",
      "Impact update",
      "Report",
    ].includes(kind)
  )
    throw Error("Invalid communication type.");
  await query(
    "with p as(insert into campaign_drafts(campaign,body,scheduled,kind,author) values($1,$2,$3,$4,$5) returning id) insert into audit(actor,action,record) select $5,'draft campaign communication',id::text from p",
    [
      field(d, "campaign", 64),
      field(d, "body", 5000),
      field(d, "scheduled", 30),
      kind,
      u,
    ],
  );
  revalidatePath("/admin/outreach");
}
export async function approveDraft(d: FormData) {
  const u = await staff("communications");
  await query(
    "with p as(update campaign_drafts set status='Approved' where id=$1 and status='Draft' and author<>$2 returning id) insert into audit(actor,action,record) select $2,'approve campaign draft',id::text from p",
    [field(d, "id", 16), u],
  );
  revalidatePath("/admin/outreach");
}
