import { publicEvent } from "../../../lib/measurement";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    (await cookies()).get("fund_analytics")?.value !== "yes"
  )
    return new Response(null, { status: 403 });
  const body = await req.json().catch(() => null),
    e = body && publicEvent(body.path, body.event);
  if (!e) return new Response(null, { status: 400 });
  const key = process.env.GA4_API_SECRET,
    id = process.env.GA4_MEASUREMENT_ID;
  if (
    process.env.GA4_TEST_ENABLED !== "1" ||
    !key ||
    !/^G-[A-Z0-9]+$/.test(id ?? "")
  )
    return new Response(null, { status: 204 });
  const res = await fetch(
    "https://www.google-analytics.com/debug/mp/collect?" +
      new URLSearchParams({ measurement_id: id!, api_secret: key }),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: randomUUID(), events: [e] }),
      signal: AbortSignal.timeout(10000),
    },
  );
  const result = res.ok ? await res.json() : null;
  return new Response(null, {
    status:
      result &&
      Array.isArray(result.validationMessages) &&
      !result.validationMessages.length
        ? 204
        : 502,
  });
}
