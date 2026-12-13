import { prepareMailchimp } from "./actions";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { approveDraft, scheduleDraft } from "../fundraising/communications";
import { syncAudience } from "./actions";
export default async function Outreach() {
  const actor = await staff("communications");
  const campaigns = await query(
      "select slug,title from campaigns where state<>'Archived'",
    ),
    drafts = await query(
      "select * from campaign_drafts order by scheduled limit 100",
    );
  return (
    <section className="wrap inner">
      <h1>Campaign communications.</h1>
      <p>
        Prepare and approve outreach here. Delivery is disabled. Transactional
        receipts remain in a separate outbox.
      </p>
      <form className="form" action={scheduleDraft}>
        <label>
          Campaign
          <select name="campaign">
            {campaigns.map((c) => (
              <option value={c.slug} key={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Purpose
          <select name="kind">
            {[
              "Preparation",
              "Reminder",
              "Launch",
              "Follow-up",
              "Impact update",
              "Report",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Planned time (UTC)
          <input type="datetime-local" name="scheduled" required />
        </label>
        <label>
          Draft message
          <textarea name="body" required maxLength={5000} />
        </label>
        <button>Schedule for review</button>
      </form>
      {drafts.map((r) => (
        <article className="panel" key={r.id}>
          <h3>
            {r.kind} · {r.status}
          </h3>
          <p>{r.body}</p>
          <small>{new Date(r.scheduled).toISOString()}</small>
          {r.status === "Approved" && (
            <form action={prepareMailchimp}>
              <input name="id" type="hidden" value={r.id} />
              <button>Prepare Mailchimp draft (no send)</button>
            </form>
          )}
          {r.status === "Draft" && r.author === actor && (
            <p>Awaiting another reviewer.</p>
          )}
          {r.status === "Draft" && r.author !== actor && (
            <form action={approveDraft}>
              <input name="id" type="hidden" value={r.id} />
              <button>Approve draft</button>
            </form>
          )}
        </article>
      ))}
      <form className="form" action={syncAudience}>
        <h2>Mailchimp suppression import</h2>
        <p>
          Read a page of 100 audience statuses. Unsubscribed and cleaned
          addresses suppress future marketing. This never creates subscribers.
        </p>
        <label>
          Page
          <input name="page" type="number" defaultValue="1" min="1" required />
        </label>
        <button>Sync suppression page</button>
      </form>
    </section>
  );
}
