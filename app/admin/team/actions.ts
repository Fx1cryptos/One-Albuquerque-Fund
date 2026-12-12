"use server";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { roles } from "../../../lib/permissions";
import { field } from "../../../lib/rules";
import { revalidatePath } from "next/cache";
export async function assign(d: FormData) {
  const u = await staff("team"),
    role = field(d, "role", 40),
    email = field(d, "email", 254).toLowerCase();
  if (
    role === "SUPER_ADMIN" ||
    (role !== "Revoke" && !roles.some((r) => r === role))
  )
    throw Error("Invalid role");
  const rows = await query(
    "with target as(select min(id) id from members where lower(email)=$1 having count(*)=1),s as(insert into staff_roles(subject,role,active) select id,$2,$3 from target on conflict(subject) do update set role=excluded.role,active=excluded.active where staff_roles.role<>'SUPER_ADMIN' returning subject), revoked as(update member_sessions set mfa=false where owner in(select subject from s)) insert into audit(actor,action,record) select $4,$5,subject from s returning id",
    [
      email,
      role === "Revoke" ? "READ_ONLY_AUDITOR" : role,
      role !== "Revoke",
      u,
      "staff access: " + role,
    ],
  );
  if (!rows.length) throw Error("Verified unique staff account required.");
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
