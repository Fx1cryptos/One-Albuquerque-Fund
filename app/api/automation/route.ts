import { query } from "../../../lib/db";
import { timingSafeEqual } from "node:crypto";
export async function POST(req: Request) {
  const key = process.env.AUTOMATION_SECRET,
    a = Buffer.from(req.headers.get("authorization") || ""),
    b = Buffer.from("Bearer " + key);
  if (
    !key ||
    key.length < 32 ||
    a.length !== b.length ||
    !timingSafeEqual(a, b)
  )
    return new Response(null, { status: 403 });
  return Response.json(
    (await query("select prepare_reports(now(),'scheduler') prepared"))[0],
  );
}
