export const intervals = ["once", "week", "month", "year"] as const;
export function donationAmount(amount: string) {
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(amount)) throw Error("Invalid USD amount");
  const [a, b = ""] = amount.split(".");
  const n = Number(a) * 100 + Number(b.padEnd(2, "0"));
  if (n < 100) throw Error("Minimum test gift is one dollar.");
  return n;
}
export function givingTuesday(y: number) {
  if (!Number.isInteger(y) || y < 2000 || y > 2100) throw Error("Invalid year");
  const first = new Date(Date.UTC(y, 10, 1));
  first.setUTCDate(1 + ((4 - first.getUTCDay() + 7) % 7) + 21 + 5);
  return first.toISOString().slice(0, 10);
}
export const cash = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n / 100,
  );
export function giftSchedule(
  frequency: string,
  start: string,
  end: string,
  tuesday: boolean,
  now = Date.now(),
) {
  if (frequency === "once" && (start || end || tuesday))
    throw Error("Dates require a recurring gift.");
  const day = 86400000;
  function parse(s: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw Error("Invalid date");
    const ms = Date.parse(s + "T12:00:00Z");
    if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== s)
      throw Error("Invalid date");
    return ms;
  }
  let from = start ? parse(start) : 0;
  if (tuesday) {
    if (frequency !== "week") throw Error("Tuesday requires weekly frequency");
    const d = new Date(from || now + 3 * day);
    d.setUTCHours(12, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() + ((2 - d.getUTCDay() + 7) % 7));
    from = d.getTime();
  }
  if (from && (from < now + 2 * day || from > now + 365 * day))
    throw Error("Start must be 2–365 days ahead.");
  const to = end ? parse(end) : 0;
  if (to && to <= (from || now)) throw Error("End must follow start.");
  return {
    start: from ? Math.floor(from / 1000) : null,
    end: to ? Math.floor(to / 1000) : null,
  };
}
