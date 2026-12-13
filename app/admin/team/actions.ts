"use server";
import { staff, principal } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { roles } from "../../../lib/permissions";
import { field } from "../../../lib/rules";
import { revalidatePath } from "next/cache";
async function owner() {
  await staff("team");
  const user = await principal();
  if (!user?.subject || user.role !== "SUPER_ADMIN")
    throw Error("Owner required");
  return user.subject;
}
export async function assign(d: FormData) {
  const maker = await owner(),
    role = field(d, "role", 40),
    email = field(d, "email", 254).toLowerCase();
  if (
    role === "SUPER_ADMIN" ||
    (role !== "Revoke" && !roles.some((r) => r === role))
  )
    throw Error("Invalid role");
  const rows = await query(
    `with target as(select min(id) id from members where lower(email)=$1 having count(*)=1),g as(insert into governance(kind,target,proposal,previous,maker) select 'Role',t.id,$2,r.role||':'||r.active::text,$3 from target t left join staff_roles r on t.id=r.subject where r.role is distinct from 'SUPER_ADMIN' on conflict do nothing returning id) insert into audit(actor,action,record) select $3,'request staff change',id::text from g returning id`,
    [email, role, maker],
  );
  if (!rows.length) throw Error("Check verified account and pending changes.");
  revalidatePath("/admin/team");
}
export async function destination(d: FormData) {
  const maker = await owner(),
    kind = field(d, "kind", 30),
    target = field(d, "target", 64),
    ref = field(d, "ref", 80);
  if (
    !["Stripe test", "Bank reference"].includes(kind) ||
    !(
      kind === "Stripe test"
        ? /^acct_[a-zA-Z0-9]{8,60}$/
        : /^vault_[a-zA-Z][a-zA-Z_-]{3,60}$/
    ).test(ref)
  )
    throw Error("Use a provider account reference or vault alias only");
  await query(
    `with g as(insert into governance(kind,target,proposal,maker) select $1,slug,$3,$4 from campaigns where slug=$2 on conflict do nothing returning id),n as(insert into alerts(subject,message) select subject,'Review destination proposal #'||g.id from staff_roles,g where role='SUPER_ADMIN' and active) insert into audit(actor,action,record) select $4,'request destination verification',id::text from g`,
    [kind, target, ref, maker],
  );
  revalidatePath("/admin/team");
}
export async function decide(d: FormData) {
  await query("select decide_change($1,$2,$3)", [
    field(d, "id", 20),
    await owner(),
    d.get("decision") === "approve",
  ]);
  revalidatePath("/admin/team");
}
export async function site(d: FormData) {
  const u = await staff("team"),
    key = field(d, "key", 20),
    url = approvedUrl(key, field(d, "url", 500));
  await query(
    "with v as(insert into org_links values($1,$2) on conflict(key) do update set url=excluded.url returning key) insert into audit(actor,action,record) select $3,'set authorized website',key from v",
    [key, url, u],
  );
  revalidatePath("/", "layout");
}
import { approvedUrl } from "../../../lib/sites";
