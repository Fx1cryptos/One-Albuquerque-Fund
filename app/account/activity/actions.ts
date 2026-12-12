"use server";
import { principal, staff } from "../../../lib/auth";
import { requireMember } from "../../../lib/member";
import { field } from "../../../lib/rules";
import { kinds } from "../../../lib/permissions";
import { query } from "../../../lib/db";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
export async function progress(d: FormData) {
  const m = await requireMember(),
    id = field(d, "id", 36),
    body = field(d, "report", 3000);
  const r = await query(
    "with t as(insert into activity_reports(application,body) select a.id,$2 from applications a join opportunities o on a.opportunity=o.id where a.id=$1 and a.owner=$3 and a.status='Approved' and o.kind in ('Grant','Sponsorship') returning id) insert into audit(actor,action,record) select $3,'submit progress report',id::text from t returning id",
    [id, body, m.id],
  );
  if (!r.length) throw Error("Approved application required.");
  revalidatePath("/account/activity");
}
export async function ticket(d: FormData) {
  const m = await requireMember();
  await query(
    "with t as(insert into admissions(code,application) select $3,a.id from applications a join opportunities o on a.opportunity=o.id where a.id=$1 and a.owner=$2 and a.status='Approved' and o.kind='Event' on conflict(application) do nothing returning application) insert into audit(actor,action,record) select $2,'issue event admission',application::text from t",
    [field(d, "id", 36), m.id, randomUUID()],
  );
  revalidatePath("/account/activity");
}
export async function checkin(d: FormData) {
  const u = await staff("opportunities");
  if (!kinds((await principal())!.role).includes("Event"))
    throw Error("Event staff required.");
  const r = await query(
    "with t as(update admissions set checked=now() where code=$1 and checked is null returning application) insert into audit(actor,action,record) select $2,'event check-in',application::text from t returning id",
    [field(d, "code", 36), u],
  );
  if (!r.length) throw Error("Invalid or previously checked admission.");
  revalidatePath("/admin/opportunities");
}
export async function hours(d: FormData) {
  const u = await staff("opportunities");
  if (!kinds((await principal())!.role).includes("Volunteer"))
    throw Error("Volunteer staff required.");
  const mins = Number(field(d, "minutes", 4));
  if (!Number.isInteger(mins) || mins < 1 || mins > 1440)
    throw Error("Invalid time");
  await query(
    "with t as(insert into volunteer_service(application,day,minutes) select a.id,$2,$3 from applications a join opportunities o on o.id=a.opportunity where a.id=$1 and a.status='Approved' and o.kind='Volunteer' returning id) insert into audit(actor,action,record) select $4,'record volunteer service',id::text from t",
    [field(d, "id", 36), field(d, "day", 10), mins, u],
  );
  revalidatePath("/admin/opportunities");
}
