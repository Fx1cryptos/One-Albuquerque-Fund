// Receipts are derived only from verified, paid provider events in test mode.
type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => (x && typeof x === "object" ? (x as Obj) : {});
export function settlement(type: string, raw: unknown) {
  const x = obj(raw);
  if (x.currency !== "usd") return null;
  if (
    type === "checkout.session.completed" ||
    type === "checkout.session.async_payment_succeeded"
  ) {
    if (x.mode !== "payment" || x.payment_status !== "paid") return null;
    return {
      gift: obj(x.metadata).gift,
      amount: x.amount_total,
      payment: x.payment_intent,
      subscription: null,
      recurring: false,
    };
  }
  if (type === "invoice.paid") {
    const s = obj(obj(x.parent).subscription_details);
    if (x.status !== "paid" || x.paid_out_of_band === true) return null;
    return {
      gift: obj(s.metadata).gift,
      amount: x.amount_paid,
      payment: x.id,
      subscription: s.subscription,
      recurring: true,
    };
  }
  return null;
}
