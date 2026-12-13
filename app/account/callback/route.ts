import { ownerSlot } from "../../../lib/bootstrap";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { request } from "../../../lib/providers";
import { hash } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { cookieOptions, memberReady } from "../../../lib/member";
export async function GET(req: Request) {
  const c = await cookies(),
    state = c.get("member_state")?.value,
    p = new URL(req.url).searchParams;
  c.delete("member_state");
  if (!memberReady() || !state || p.get("state") !== state || !p.get("code"))
    return new Response("Sign-in expired.", { status: 400 });
  try {
    const t = await request("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: p.get("code")!,
        client_id: process.env.MEMBER_GOOGLE_ID!,
        client_secret: process.env.MEMBER_GOOGLE_SECRET!,
        redirect_uri: process.env.MEMBER_GOOGLE_CALLBACK!,
      }),
    });
    const user = await request(
      "https://openidconnect.googleapis.com/v1/userinfo",
      { headers: { Authorization: "Bearer " + t.access_token } },
    );
    if (!user.sub || !user.email || user.email_verified !== true) throw Error();
    const token = randomBytes(32).toString("hex");
    await query(
      "insert into members(id,email,name) values($1,$2,$3) on conflict(id) do update set email=excluded.email,name=excluded.name",
      [user.sub, user.email, user.name || user.email],
    );
    await query(
      "insert into member_sessions(token,owner,expires) values($1,$2,now()+interval '4 hours')",
      [hash(token), user.sub],
    );
    const slot = ownerSlot(
      user.email,
      user.sub,
      user.email_verified,
      process.env,
    );
    if (slot) {
      await query(
        "with added as(insert into staff_roles(subject,role,owner_slot) values($1,'SUPER_ADMIN',$3) on conflict do nothing returning subject) insert into audit(actor,action,record) select $2,'bootstrap verified owner',subject from added",
        [user.sub, user.email.toLowerCase(), slot],
      );
    }
    await query(
      "with a as(insert into alerts(subject,message) select subject,'Google sign-in. MFA required for staff access.' from staff_roles where subject=$1 and active returning subject) insert into audit(actor,action,record) select subject,'staff Google sign-in',subject from a",
      [user.sub],
    );
    c.set("member_session", token, { ...cookieOptions, maxAge: 14400 });
  } catch {
    return new Response("Unable to verify the account.", { status: 403 });
  }
  redirect("/account");
}
