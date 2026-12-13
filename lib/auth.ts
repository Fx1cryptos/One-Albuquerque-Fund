import "server-only";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { query } from "./db";
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
import { permits } from "./permissions";
export async function principal() {
  const c = await cookies(),
    member = c.get("member_session")?.value;
  if (member) {
    const r = (
      await query(
        "select lower(m.email) as actor,r.subject,r.role from member_sessions s join staff_roles r on r.subject=s.owner join members m on m.id=s.owner where s.token=$1 and s.expires>now() and s.mfa and r.active",
        [hash(member)],
      )
    )[0];
    if (r) return r;
  }
  const token = c.get("hub_session")?.value;
  if (
    (process.env.NODE_ENV === "production" &&
      process.env.LOCAL_PREVIEW !== "1") ||
    !token ||
    !process.env.STAFF_EMAIL ||
    !process.env.STAFF_PASSWORD_HASH
  )
    return null;
  const r = (
    await query(
      "select actor from sessions where token=$1 and expires>now() and actor=$2",
      [hash(token), process.env.STAFF_EMAIL],
    )
  )[0];
  return r
    ? { subject: "", actor: r.actor.toLowerCase(), role: "EXECUTIVE_DIRECTOR" }
    : null;
}
export async function staff(permission: string) {
  const r = await principal();
  if (!r) redirect("/admin");
  if (!permits(r.role, permission)) redirect("/admin?denied=1");
  return r.actor;
}
