"use server";
import { kinds } from "../../lib/permissions";
import { cookies } from "next/headers";
import { principal, hash, staff } from "../../lib/auth";
import { requireMember } from "../../lib/member";
import { query } from "../../lib/db";
import { field } from "../../lib/rules";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export async function leave() {
  const c = await cookies();
  await query("delete from member_sessions where token=$1", [
    hash(c.get("member_session")?.value ?? ""),
  ]);
  c.delete("member_session");
  redirect("/account");
}
export async function apply(d: FormData) {
  const m = await requireMember(),
    state = field(d, "state", 12);
  if (!["Submitted", "Draft"].includes(state)) throw Error("Invalid state");
  const result = await query(
    "insert into applications(id,owner,opportunity,body,status) select $1,$2,id,$4,$5 from opportunities where id=$3 and published and deadline>=current_date and (kind<>'Volunteer' or $6::boolean) on conflict(owner,opportunity) do update set body=excluded.body,status=excluded.status,updated_at=now() where applications.status in ('Draft','Information requested') returning id",
    [
      randomUUID(),
      m.id,
      field(d, "opportunity", 16),
      field(d, "body", 5000),
      state,
      d.get("adult") === "on",
    ],
  );
  if (!result.length) throw Error("This application is no longer editable.");
  revalidatePath("/account");
}
export async function opportunity(d: FormData) {
  const u = await staff("opportunities"),
    kind = field(d, "kind", 20);
  const role = (await principal())!.role;
  if (role === "GRANT_REVIEWER" || !kinds(role).includes(kind)) throw Error();
  await query(
    "with v as(insert into opportunities(kind,title,description,deadline,published) values($1,$2,$3,$4,true) returning id) insert into audit(actor,action,record) select $5,'publish opportunity',id::text from v",
    [
      kind,
      field(d, "title", 180),
      field(d, "description", 6000),
      field(d, "deadline", 10),
      u,
    ],
  );
  revalidatePath("/admin/opportunities");
  revalidatePath("/account");
}
export async function review(d: FormData) {
  const u = await staff("opportunities"),
    v = field(d, "status", 24);
  if (
    !["Under review", "Approved", "Declined", "Information requested"].includes(
      v,
    )
  )
    throw Error();
  if ((await principal())!.role === "GRANT_REVIEWER" && v !== "Under review")
    throw Error("Manager decision required.");
  await query(
    "with a as(update applications set status=$2,updated_at=now() where opportunity in(select id from opportunities where kind=any($4::text[])) and id=$1 and ((status='Submitted' and $2='Under review') or (status='Under review' and $2<>'Under review')) returning id) insert into audit(actor,action,record) select $3,'application '||$2,id::text from a",
    [field(d, "id", 36), v, u, kinds((await principal())!.role)],
  );
  revalidatePath("/admin/opportunities");
}
export async function preferences(d: FormData) {
  const m = await requireMember();
  await query(
    `with p as(insert into member_preferences select $1,$2,slug,$4 from campaigns where slug=$3 and state='Open' on conflict(subject) do update set display_name=excluded.display_name,campaign=excluded.campaign,frequency=excluded.frequency returning subject) insert into audit(actor,action,record) select subject,'save giving preferences',subject from p`,
    [
      m.id,
      field(d, "name", 120),
      field(d, "campaign", 64),
      field(d, "frequency", 6),
    ],
  );
  revalidatePath("/account");
}
