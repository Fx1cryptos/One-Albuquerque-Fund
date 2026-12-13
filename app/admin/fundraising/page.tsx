import Link from "next/link";
import { requestRefund, approveRefund } from "./refunds";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { cash } from "../../../lib/giving";
import { annual, transitionCampaign, campaignDetails } from "./actions";
export default async function Fundraising({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    date?: string;
    campaign?: string;
    status?: string;
  }>;
}) {
  await staff("fundraising");
  const q = await searchParams,
    day = q.date && /^\d{4}-\d{2}-\d{2}$/.test(q.date) ? q.date : null,
    records = await query(
      "select g.id,g.cents,g.frequency,g.status,m.email,g.campaign from gifts g join members m on m.id=g.owner_id where m.email ilike $1 and ($2::date is null or g.created_at::date=$2) and ($3='' or g.campaign=$3) and ($4='' or g.status=$4) order by g.created_at desc limit 100",
      [
        "%" + (q.search ?? "").slice(0, 200) + "%",
        day,
        q.campaign ?? "",
        q.status ?? "",
      ],
    );
  const rows = await query(
    "select c.*,coalesce(sum(l.cents-coalesce(v.cents,0)),0) total,count(l.id) payments from campaigns c left join gifts g on g.campaign=c.slug left join gift_ledger l on l.gift=g.id left join gift_reversals v on v.payment=l.id group by c.slug order by c.day desc nulls last",
  );
  return (
    <section className="wrap inner">
      <span className="eyebrow">STAFF · FINANCE</span>
      <h1>Fundraising center.</h1>
      <p>
        Sandbox payments only. Recorded donation revenue is separate from
        invoices, pledges and campaign goals.
      </p>
      <p>
        <Link href="/admin/allocations">
          Community partners & allocation proposals →
        </Link>
      </p>
      <form className="form" action={annual}>
        <h3>Prepare an annual GivingTuesday campaign</h3>
        <label>
          Campaign year
          <input type="number" min="2000" max="2100" name="year" required />
        </label>
        <label>
          Goal in USD
          <input type="number" min="1" step=".01" name="goal" required />
        </label>
        <button>Create draft campaign</button>
      </form>
      {rows.map((r) => (
        <article className="panel" key={r.slug}>
          <small>
            {r.kind} · {r.state}
          </small>
          <h3>{r.title}</h3>
          <p>
            {cash(+r.total)} confirmed in sandbox · {r.payments} payments{" "}
            {r.goal && " · Goal " + cash(+r.goal)}
          </p>
          {r.state !== "Archived" && (
            <details>
              <summary>Campaign name and goal</summary>
              <form action={campaignDetails} className="form">
                <input name="slug" type="hidden" value={r.slug} />
                <label>
                  Public name
                  <input
                    name="title"
                    required
                    maxLength={140}
                    defaultValue={r.title}
                  />
                </label>
                <label>
                  Goal in USD
                  <input
                    name="goal"
                    type="number"
                    min="1"
                    step=".01"
                    required
                    defaultValue={r.goal ? +r.goal / 100 : ""}
                  />
                </label>
                <button>Save campaign details</button>
              </form>
            </details>
          )}
          {r.state !== "Archived" && (
            <form action={transitionCampaign}>
              <input name="slug" type="hidden" value={r.slug} />
              <label>
                Campaign status{" "}
                <select name="state">
                  {(r.state === "Closed"
                    ? ["Archived"]
                    : ["Open", "Paused", "Closed"]
                  ).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <button>Apply status</button>
            </form>
          )}
        </article>
      ))}
      <form className="form">
        <h2>Find donations</h2>
        <label>
          Donor email
          <input name="search" defaultValue={q.search} />
        </label>
        <label>
          Campaign
          <select name="campaign" defaultValue={q.campaign}>
            <option value="">All destinations</option>
            {rows.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" name="date" defaultValue={q.date} />
        </label>
        <label>
          Status
          <select name="status" defaultValue={q.status}>
            <option value="">All statuses</option>
            {["Pending", "Confirmed", "Cancelled", "Payment failed"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </label>
        <button>Filter records</button>
      </form>
      {records.map((g) => (
        <p key={g.id}>
          {g.email} · {g.campaign} · {cash(+g.cents)} · {g.frequency} ·{" "}
          {g.status}
        </p>
      ))}
      <article className="panel">
        <h2>Test refunds</h2>
        <form className="form" action={requestRefund}>
          <label>
            One-time receipt number
            <input name="receipt" required />
          </label>
          <label>
            Reason
            <input name="reason" required maxLength={300} />
          </label>
          <button>Prepare refund request</button>
        </form>
        {(
          await query(
            "select id,payment,state,reason from refund_requests order by payment desc limit 50",
          )
        ).map((r) => (
          <form key={r.id} action={approveRefund}>
            <p>
              Receipt {r.payment} · {r.state} · {r.reason}
            </p>
            {["Requested", "Approved"].includes(r.state) && (
              <>
                <input type="hidden" name="id" value={r.id} />
                <button>Authorize test refund</button>
              </>
            )}
          </form>
        ))}
      </article>
      <a download href="/admin/fundraising/export">
        Download payment statement (CSV)
      </a>
    </section>
  );
}
