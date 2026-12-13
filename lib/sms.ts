import { createHmac, timingSafeEqual } from "node:crypto";
export function verifySms(
  url: string,
  fields: URLSearchParams,
  signature: string,
  secret: string,
) {
  const keys = Array.from(fields.keys()).sort();
  if (!secret || new Set(keys).size !== keys.length) return false;
  const digest = createHmac("sha1", secret)
    .update(url + keys.map((k) => k + fields.get(k)).join(""))
    .digest("base64");
  const supplied = Buffer.from(signature);
  return (
    supplied.length === digest.length &&
    timingSafeEqual(supplied, Buffer.from(digest))
  );
}
export function keyword(body: string) {
  const word = body.trim().toUpperCase();
  return [
    "STOP",
    "CANCEL",
    "QUIT",
    "UNSUBSCRIBE",
    "END",
    "STOPALL",
    "REVOKE",
    "OPTOUT",
  ].includes(word)
    ? "STOP"
    : word === "HELP"
      ? "HELP"
      : null;
}
