export const categories = [
  "Sponsorship",
  "Event & ticketing",
  "Service",
  "Corporate",
  "Standard",
] as const;
export function invoiceLine(price: string, quantity: string) {
  if (
    !/^\d{1,6}(\.\d{1,2})?$/.test(price) ||
    !/^\d{1,4}$/.test(quantity) ||
    Number(quantity) < 1
  )
    throw Error("Enter a valid quantity and USD price.");
  const [a, b = ""] = price.split(".");
  const cents = Number(a) * 100 + Number(b.padEnd(2, "0"));
  return { cents, qty: Number(quantity), total: cents * Number(quantity) };
}
export function field(d: FormData, key: string, max: number) {
  const v = d.get(key);
  if (typeof v !== "string" || !v.trim() || v.trim().length > max)
    throw Error("Invalid " + key);
  return v.trim();
}
