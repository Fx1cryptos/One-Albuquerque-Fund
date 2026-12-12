import { staff, hash } from "../../../../lib/auth";
import { query } from "../../../../lib/db";
import { googleReady } from "../../../../lib/providers";
import { randomBytes } from "node:crypto";
export async function GET() {
  const user = await staff("communications");
  if (!googleReady())
    return new Response("Google OAuth configuration required.", {
      status: 503,
    });
  const state = randomBytes(32).toString("hex");
  await query(
    "insert into oauth_states values($1,$2,now()+interval '5 minutes')",
    [hash(state), user],
  );
  return Response.redirect(
    "https://accounts.google.com/o/oauth2/v2/auth?" +
      new URLSearchParams({
        response_type: "code",
        client_id: process.env.GOOGLE_CLIENT_ID!,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
        scope: "https://www.googleapis.com/auth/gmail.readonly",
        state,
        access_type: "offline",
        prompt: "consent",
      }),
  );
}
