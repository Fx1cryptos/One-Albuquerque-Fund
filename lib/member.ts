import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "./db";
import { hash } from "./auth";
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure:
    process.env.NODE_ENV === "production" && process.env.LOCAL_PREVIEW !== "1",
  path: "/",
};
export const memberReady = () =>
  !!(
    process.env.MEMBER_GOOGLE_ID &&
    process.env.MEMBER_GOOGLE_SECRET &&
    process.env.MEMBER_GOOGLE_CALLBACK
  );
export async function member() {
  const key = (await cookies()).get("member_session")?.value;
  if (!key) return null;
  return (
    (
      await query(
        "select m.id,m.name,m.email from members m join member_sessions s on s.owner=m.id where s.token=$1 and s.expires>now()",
        [hash(key)],
      )
    )[0] ?? null
  );
}
export async function requireMember() {
  const m = await member();
  if (!m) redirect("/account");
  return m;
}
