import { stripe, sandboxReady } from "../../../../lib/payments";
import { settlement } from "../../../../lib/settlement";
import { query } from "../../../../lib/db";
export async function POST(req: Request) {
  if (!sandboxReady()) return new Response(null, { status: 503 });
  const sig = req.headers.get("stripe-signature");
  if (!sig || Number(req.headers.get("content-length")) > 200000)
    return new Response(null, { status: 400 });
  let e;
  try {
    e = stripe().webhooks.constructEvent(
      await req.text(),
      sig,
      process.env.STRIPE_TEST_WEBHOOK_SECRET!,
    );
  } catch {
    return new Response(null, { status: 400 });
  }
  if (e.livemode) return new Response(null, { status: 400 });
  if (
    (e.type === "refund.created" || e.type === "refund.updated") &&
    e.data.object.status === "succeeded"
  ) {
    const ref = e.data.object,
      request = ref.metadata?.request;
    if (
      request &&
      /^[a-f0-9-]{36}$/i.test(request) &&
      typeof ref.payment_intent === "string" &&
      ref.currency === "usd"
    ) {
      await query(
        "with r as(update refund_requests r set state='Refunded' from gift_ledger l where r.id=$1 and r.state='Approved' and l.id=r.payment and l.payment=$2 and l.cents=$3 returning r.payment,l.gift),rev as(insert into gift_reversals(payment,provider_ref,cents) select payment,$4,$3 from r on conflict do nothing),a as(insert into audit(actor,action,record) select 'stripe-test','verified refund',$4 from r) insert into gift_outbox(gift,event,kind) select gift,$4,'Refund notification' from r on conflict do nothing",
        [request, ref.payment_intent, ref.amount, ref.id],
      );
    }
    return new Response(null, { status: 204 });
  }
  if (
    e.type === "checkout.session.completed" &&
    e.data.object.mode === "subscription"
  ) {
    const session = e.data.object,
      sub = session.subscription,
      gift = session.metadata?.gift;
    if (typeof sub === "string" && gift && /^[a-f0-9-]{36}$/i.test(gift)) {
      const g = (
        await query(
          "update gifts set subscription=$1 where id=$2 and frequency<>'once' and (subscription is null or subscription=$1) returning end_epoch",
          [sub, gift],
        )
      )[0];
      if (g?.end_epoch)
        await stripe().subscriptions.update(
          sub,
          { cancel_at: Number(g.end_epoch) },
          { idempotencyKey: "end-" + gift },
        );
    }
    return new Response(null, { status: 204 });
  }
  const x = settlement(e.type, e.data.object);
  if (
    x &&
    typeof x.gift === "string" &&
    /^[\da-f-]{36}$/i.test(x.gift) &&
    typeof x.payment === "string" &&
    Number.isSafeInteger(x.amount) &&
    (!x.recurring || typeof x.subscription === "string")
  ) {
    await query(
      "with g as(select * from gifts where id=$1 and cents=$2 and (frequency<>'once' or status<>'Confirmed') and (frequency<>'once')=$5 and (subscription is null or subscription=$6) for update),l as(insert into gift_ledger(gift,event,payment,cents) select id,$3,$4,cents from g on conflict do nothing returning gift),u as(update gifts set status=case when status='Cancelled' then status else 'Confirmed' end,subscription=coalesce(subscription,$6) where id in(select gift from l) returning id),a as(insert into audit(actor,action,record) select 'stripe-test','verified donation',id::text from u) insert into gift_outbox(gift,event,kind) select id,$3,'Sandbox receipt' from u",
      [x.gift, x.amount, e.id, x.payment, x.recurring, x.subscription],
    );
  } else if (
    e.type === "customer.subscription.deleted" ||
    e.type === "invoice.payment_failed"
  ) {
    const sub =
      e.type === "customer.subscription.deleted"
        ? e.data.object.id
        : e.data.object.parent?.subscription_details?.subscription;
    if (typeof sub === "string")
      await query(
        "with g as(update gifts set status=$2 where subscription=$1 and status<>'Cancelled' returning id) insert into gift_outbox(gift,event,kind) select id,$3,$2 from g on conflict do nothing",
        [
          sub,
          e.type === "customer.subscription.deleted"
            ? "Cancelled"
            : "Payment failed",
          e.id,
        ],
      );
  }
  return new Response(null, { status: 204 });
}
