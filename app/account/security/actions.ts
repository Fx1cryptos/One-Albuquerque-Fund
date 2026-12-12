"use server";
import { requireMember } from "../../../lib/member";
import { query, limit } from "../../../lib/db";
import { seed, validStep } from "../../../lib/totp";
import { seal, unseal } from "../../../lib/providers";
import { hash } from "../../../lib/auth";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
export async function enroll() {
  const m = await requireMember();
  if (!/^[a-f\d]{64}$/i.test(process.env.TOKEN_ENCRYPTION_KEY ?? ""))
    throw Error("Encryption setup required.");
  await query(
    "insert into staff_mfa(subject,secret) select subject,$2 from staff_roles where subject=$1 and active on conflict do nothing",
    [m.id, seal(seed())],
  );
  revalidatePath("/account/security");
}
export async function verify(_: string, d: FormData) {
  const m = await requireMember(),
    t = (await cookies()).get("member_session")?.value;
  if (!t || !(await limit("mfa:" + m.id, 12))) return "Try again later.";
  const row = (
    await query(
      "select f.* from staff_mfa f join staff_roles r using(subject) where subject=$1 and r.active",
      [m.id],
    )
  )[0];
  if (!row) return "Enrollment required.";
  const c = String(d.get("code") ?? "");
  const step = validStep(unseal(row.secret), c);
  const backup = randomBytes(20).toString("hex");
  const changed = await query(
    "with v as(update staff_mfa set confirmed=true,last_step=coalesce($2::bigint,last_step),recovery=case when not confirmed or $2::bigint is null then $4 else recovery end where subject=$1 and (($2::bigint is not null and last_step<$2) or ($2::bigint is null and confirmed and recovery=$3)) returning subject),s as(update member_sessions set mfa=true where token=$5 and owner in(select subject from v) and expires>now() returning owner) insert into audit(actor,action,record) select owner,'verify staff second factor',owner from s returning id",
    [m.id, step, hash(c), hash(backup), hash(t)],
  );
  if (!changed.length) return "Invalid or previously used code.";
  return !row.confirmed || step === null
    ? "Verified. Save your one-time recovery code privately: " + backup
    : "Verified. Open the staff workspace.";
}
