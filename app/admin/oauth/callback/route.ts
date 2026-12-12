import { staff, hash } from "../../../../lib/auth";
import { query } from "../../../../lib/db";
import { googleToken, seal, request } from "../../../../lib/providers";
import { org } from "../../../../lib/org";
import { redirect } from "next/navigation";
export async function GET(req: Request) {
  const user = await staff("communications"),
    p = new URL(req.url).searchParams;
  const state = await query(
    "delete from oauth_states where key=$1 and actor=$2 and expires>now() returning key",
    [hash(p.get("state") ?? ""), user],
  );
  if (!state.length || !p.get("code"))
    return new Response("Authorization was not completed.", { status: 400 });
  try {
    const token = await googleToken({
      grant_type: "authorization_code",
      code: p.get("code")!,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
    });
    if (!token.refresh_token) throw Error();
    const profile = await request(
      "https://gmail.googleapis.com/gmail/v1/users/me/profile",
      { headers: { Authorization: "Bearer " + token.access_token } },
    );
    if (profile.emailAddress?.toLowerCase() !== org.email)
      return new Response("Please connect the designated directory mailbox.", {
        status: 403,
      });
    await query(
      "insert into mail_tokens values($1,$2) on conflict(actor) do update set cipher=excluded.cipher",
      [user, seal(token.refresh_token)],
    );
  } catch {
    return new Response("Mailbox authorization failed.", { status: 502 });
  }
  redirect("/admin/operations");
}
