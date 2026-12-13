"use server";
import { staff, principal } from "../../lib/auth";
import { field } from "../../lib/rules";
import { query } from "../../lib/db";
import { revalidatePath } from "next/cache";
import { kinds } from "../../lib/permissions";
export async function claim(d: FormData) {
  await staff("directory");
  const user = await principal();
  if (!user?.subject) throw Error("Verified staff required");
  await query(
    `with i as(update inquiries set assigned_to=case when assigned_to is null then $1 else null end where id=$2 and status='New' and (assigned_to is null or assigned_to=$1 or $3) returning id,assigned_to) insert into audit(actor,action,record) select $1,case when assigned_to is null then 'release inquiry' else 'claim inquiry' end,id::text from i`,
    [user.subject, field(d, "id", 36), user.role === "SUPER_ADMIN"],
  );
  revalidatePath("/admin");
}
export async function plan(d: FormData) {
  const u = await staff("opportunities"),
    role = (await principal())!.role;
  if (!kinds(role).includes("Event")) throw Error("Event manager required");
  const budget = field(d, "budget", 9);
  if (!/^\d{1,9}$/.test(budget)) throw Error("Whole dollar budget required");
  await query(
    `with e as(update opportunities set budget=$1,event_at=$2::timestamp at time zone 'America/Denver' where id=$3 and kind='Event' returning id) insert into audit(actor,action,record) select $4,'set event schedule and budget',id::text from e`,
    [Number(budget) * 100, field(d, "time", 16), field(d, "id", 18), u],
  );
  revalidatePath("/admin/opportunities");
}
