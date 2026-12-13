import { unsubscribe } from "./preferences";
import { requireMember } from "../../../lib/member";
import { query } from "../../../lib/db";
import { cash } from "../../../lib/giving";
import { cancel, manageMethod } from "../../donate/actions";
export default async function Giving() {
  const m = await requireMember(),
    rows = await query(
      "select g.*,c.title from gifts g join campaigns c on c.slug=g.campaign where owner_id=$1 order by created_at desc",
      [m.id],
    ),
    payments = await query(
      "select l.id,l.payment,l.cents,l.posted,c.title from gift_ledger l join gifts g on g.id=l.gift join campaigns c on c.slug=g.campaign where g.owner_id=$1 order by l.id desc",
      [m.id],
    );
  return (
    <section className="wrap inner">
      <h1>Your giving.</h1>
      <p>Test records only. A checkout return does not confirm payment.</p>
      {!rows.length && <p>No gifts recorded.</p>}
      {rows.map((g) => (
        <article className="panel" key={g.id}>
          <h3>{g.title}</h3>
          {g.subscription && (
            <form action={manageMethod}>
              <input type="hidden" name="id" value={g.id} />
              <button>Update test payment method</button>
            </form>
          )}
          <p>
            {cash(+g.cents)} · {g.frequency} · {g.status}
          </p>
          {g.subscription && g.status !== "Cancelled" && (
            <form action={cancel}>
              <input type="hidden" name="id" value={g.id} />
              <button>Cancel recurring test donation</button>
            </form>
          )}
        </article>
      ))}
      <h2>Sandbox receipts</h2>
      {payments.map((p) => (
        <p key={p.id}>
          <a href={`/account/giving/receipt/${p.id}`}>Download</a> Test receipt
          #{p.id} · {p.title} · {cash(+p.cents)} ·{" "}
          {new Date(p.posted).toISOString().slice(0, 10)}
        </p>
      ))}
      <form action={unsubscribe}>
        <button>Unsubscribe from fundraising emails</button>
      </form>
    </section>
  );
}
