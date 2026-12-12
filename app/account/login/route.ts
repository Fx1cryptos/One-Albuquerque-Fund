import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { cookieOptions, memberReady } from "../../../lib/member";
export async function GET() {
  if (!memberReady())
    return new Response("Community sign-in requires configuration.", {
      status: 503,
    });
  const state = randomBytes(32).toString("hex");
  (await cookies()).set("member_state", state, {
    ...cookieOptions,
    maxAge: 300,
  });
  return Response.redirect(
    "https://accounts.google.com/o/oauth2/v2/auth?" +
      new URLSearchParams({
        client_id: process.env.MEMBER_GOOGLE_ID!,
        redirect_uri: process.env.MEMBER_GOOGLE_CALLBACK!,
        response_type: "code",
        scope: "openid email profile",
        state,
      }),
  );
}
