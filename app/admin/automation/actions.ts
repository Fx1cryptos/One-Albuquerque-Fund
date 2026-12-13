"use server";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { field } from "../../../lib/rules";
import { revalidatePath } from "next/cache";
const path = "/admin/automation";
export async function save(d: FormData) {
  const u = await staff("communications"),
    levels = field(d, "levels", 50);
  if (!/^[1-9]\d{0,4}(,[1-9]\d{0,4}){1,5}$/.test(levels))
    throw Error("Use two to six whole dollar amounts");
  await query(
    `with w as(update weekly set title=$1,subject=$2,body=$3,sms=$4,segment=$5,feature=$6,starts=$7,ends=$8,hour=$9,author=$10,levels=$11 returning id),cancel as(update jobs set state='Cancelled' where name='Tuesday Giving' and state in ('Prepared','Copy approved')) insert into audit(actor,action,record) values($10,'edit Tuesday draft','weekly')`,
    [
      field(d, "title", 160),
      field(d, "subject", 160),
      field(d, "body", 10000),
      field(d, "sms", 500),
      String(d.get("segment") || "")
        .trim()
        .slice(0, 80),
      field(d, "feature", 64),
      d.get("starts") || null,
      d.get("ends") || null,
      field(d, "hour", 2),
      u,
      levels,
    ],
  );
  revalidatePath(path);
}
export async function toggle(d: FormData) {
  const u = await staff("team");
  await query(
    `with r as(update schedules set enabled=$1 where name=$2 returning name) insert into audit(actor,action,record) select $3,'set schedule '||$1::text,name from r`,
    [d.get("enable") === "true", field(d, "name", 60), u],
  );
  revalidatePath(path);
}
export async function prepare() {
  const u = await staff("team");
  await query("select prepare_reports(now(),$1)", [u]);
  revalidatePath(path);
}
export async function review(d: FormData) {
  const u = await staff("communications"),
    approve = d.get("decision") === "approve";
  await query(
    `with j as(update jobs set checker=$1,state=case when $2 then 'Copy approved' else 'Cancelled' end where id=$3 and name='Tuesday Giving' and state='Prepared' and (not $2 or (actor<>$1 and snapshot->>'author'<>$1 and snapshot= (select to_jsonb(w) from weekly w) and snapshot::text not like '%[VERIFIED%' and snapshot::text not like '%[INSERT%' and snapshot->>'sms' ilike '%STOP%')) returning id) insert into audit(actor,action,record) select $1,'review campaign copy '||$2::text,id::text from j`,
    [u, approve, field(d, "id", 20)],
  );
  revalidatePath(path);
}
