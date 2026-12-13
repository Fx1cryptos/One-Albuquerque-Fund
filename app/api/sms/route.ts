import { keyword, verifySms } from "../../../lib/sms";
import { query } from "../../../lib/db";
export async function POST(req: Request) {
  const {
    TWILIO_AUTH_TOKEN: secret,
    SMS_CALLBACK_URL: url,
    SMS_VERIFIED_NUMBER: number,
  } = process.env;
  if (
    !secret ||
    !url ||
    !number ||
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  )
    return new Response(null, { status: 403 });
  const f = new URLSearchParams(await req.text()),
    from = f.get("From") || "";
  if (
    !verifySms(url, f, req.headers.get("x-twilio-signature") || "", secret) ||
    f.get("To") !== number ||
    !/^\+1\d{10}$/.test(from)
  )
    return new Response(null, { status: 403 });
  const action = keyword(f.get("OptOutType") || f.get("Body") || "");
  if (action === "STOP")
    await query(
      `with s as(insert into sms_blocks(phone,reason) values($1,'Inbound STOP') on conflict do nothing returning phone) insert into audit(actor,action,record) select 'SMS provider','STOP','suppression' from s`,
      [from],
    );
  if (action === "HELP")
    await query(
      "insert into audit(actor,action,record) values('SMS provider','HELP','provider-managed response')",
    );
  return new Response("<Response/>", {
    headers: { "Content-Type": "application/xml" },
  });
}
