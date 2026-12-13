import { GoogleAuth } from "google-auth-library";
export const capabilities = [
  "Executive",
  "Fundraising",
  "Donor engagement",
  "Community assistance",
  "Volunteers",
  "Grants and compliance",
  "Events",
  "Communications",
  "Governance",
  "Research",
];
async function identity(audience: string) {
  const client = await new GoogleAuth().getIdTokenClient(audience);
  return (await client.getRequestHeaders()).get("authorization");
}
export async function askCloud(
  endpoint: string,
  prompt: string,
  authorize = identity,
  send = fetch,
) {
  const target = new URL(endpoint);
  if (
    target.protocol !== "https:" ||
    !target.hostname.endsWith(".run.app") ||
    target.username ||
    target.password ||
    target.port ||
    target.search ||
    target.hash
  )
    throw Error("Approved Cloud Run URL required");
  const token = await authorize(target.origin);
  if (!token?.startsWith("Bearer ") || token.length <= 7)
    throw Error("Cloud identity unavailable");
  const result = await send(target, {
    method: "POST",
    headers: { Authorization: token, "Content-Type": "application/json" },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ prompt, tools: [] }),
  });
  if (!result.ok) throw Error("Agent unavailable");
  const data = await result.json();
  if (
    typeof data.text !== "string" ||
    !data.text.trim() ||
    data.text.length > 20000
  )
    throw Error("Invalid response");
  return data.text as string;
}
