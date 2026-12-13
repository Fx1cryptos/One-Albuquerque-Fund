import "server-only";
export async function object(key: string, data?: Buffer) {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: secret } = process.env;
  if (
    !url ||
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) ||
    !secret ||
    !/^[-a-f0-9]{36}\.pdf$/.test(key)
  )
    throw Error("Private storage unavailable");
  const response = await fetch(
    `${url}/storage/v1/object/${data ? "" : "authenticated/"}hub-private/${key}`,
    {
      method: data ? "POST" : "GET",
      headers: {
        apikey: secret,
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/pdf",
      },
      body: data ? new Uint8Array(data) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!response.ok) throw Error("Private storage unavailable");
  return Buffer.from(await response.arrayBuffer());
}
