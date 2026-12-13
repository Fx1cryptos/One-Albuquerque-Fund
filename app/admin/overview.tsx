import { query } from "../../lib/db";
import { cash } from "../../lib/giving";
import { permits, kinds } from "../../lib/permissions";
export async function Overview({ role }: { role: string }) {
  const finance = permits(role, "finance")
    ? (
        await query(
          "select (select count(*) from campaigns where state='Open') campaigns,(select count(distinct owner_id) from gifts join gift_ledger on gifts.id=gift_ledger.gift) donors,(select coalesce(sum(cents),0) from gift_ledger where posted>=date_trunc('month',now())) gross,(select coalesce(sum(cents),0) from gift_ledger)-(select coalesce(sum(cents),0) from gift_reversals) net,(select coalesce(sum(cents),0) from gifts where frequency='month' and status='Confirmed') monthly,(select coalesce(sum(paid_cents),0) from invoices) paid,(select count(*) from refund_requests where state='Requested') refunds,(select count(*) from allocation_requests where checker is null) allocations",
        )
      )[0]
    : null;
  const groups = kinds(role).length
    ? await query(
        "select o.kind,count(a.id) applications from opportunities o left join applications a on a.opportunity=o.id where o.kind=any($1::text[]) group by o.kind",
        [kinds(role)],
      )
    : [];
  return (
    <>
      <h2>Operational overview</h2>
      {finance && (
        <div className="cards">
          {[
            ["Open campaigns", finance.campaigns],
            ["Donors with recorded payments", finance.donors],
            ["Gross test gifts this month", cash(+finance.gross)],
            ["Net test donations", cash(+finance.net)],
            ["Confirmed monthly plans", cash(+finance.monthly)],
            ["Recorded invoice payments", cash(+finance.paid)],
            ["Refunds awaiting approval", finance.refunds],
            ["Pending allocations", finance.allocations],
          ].map(([k, v]) => (
            <article className="card" key={k}>
              <p>{k}</p>
              <h3>{v}</h3>
            </article>
          ))}
        </div>
      )}
      {groups.map((r) => (
        <p key={r.kind}>
          {r.kind}: {r.applications} applications
        </p>
      ))}
      {permits(role, "directory") && (
        <p>
          Open inquiries:{" "}
          {
            (
              await query("select count(*) n from inquiries where status='New'")
            )[0].n
          }
        </p>
      )}
      {permits(role, "audit") && (
        <article className="panel">
          <h3>Recent administrative activity</h3>
          {(
            await query(
              "select id,action,at from audit order by id desc limit 5",
            )
          ).map((r) => (
            <p key={r.id}>
              {r.action} · {new Date(r.at).toISOString().slice(0, 10)}
            </p>
          ))}
        </article>
      )}
    </>
  );
}
