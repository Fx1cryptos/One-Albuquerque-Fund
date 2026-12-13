import { staff, principal } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { save, toggle, prepare, review } from "./actions";
import Link from "next/link";
export default async function Automation() {
  const u = await staff("communications"),
    owner = (await principal())?.role === "SUPER_ADMIN",
    w = (await query("select * from weekly"))[0];
  return (
    <section className="wrap inner">
      <Link href="/admin">← Staff workspace</Link>
      <h1>Automation center.</h1>
      <span className="eyebrow">ONE ABQ TUESDAY GIVING</span>
      <h2>One Albuquerque. One Community. One Opportunity to Give Back.</h2>
      <p>
        Weekly preparation only · Albuquerque time. Annual GivingTuesday is
        managed separately. Delivery is locked pending verified links, sender
        registration, provider authorization and final review.
      </p>
      <form action={save} className="form">
        <h3>Newsletter and SMS draft</h3>
        {["title", "subject", "body", "sms"].map((k) => (
          <label key={k}>
            {k.toUpperCase()}
            <textarea
              rows={k === "body" ? 15 : 3}
              required
              name={k}
              defaultValue={w[k]}
            />
          </label>
        ))}
        <label>
          Featured program
          <select name="feature" defaultValue={w.feature}>
            {(
              await query(
                "select title,slug from campaigns where state='Open' and slug<>'tuesday'",
              )
            ).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Contact category (blank: all eligible)
          <input name="segment" defaultValue={w.segment} />
        </label>
        <label>
          Suggested dollars, comma separated
          <input required name="levels" defaultValue={w.levels} />
        </label>
        {["starts", "ends"].map((k) => (
          <label key={k}>
            {k}
            <input
              type="date"
              name={k}
              defaultValue={
                w[k] ? new Date(w[k]).toISOString().slice(0, 10) : ""
              }
            />
          </label>
        ))}
        <label>
          Preparation hour (0–23, all reports)
          <input
            type="number"
            name="hour"
            required
            min="0"
            max="23"
            defaultValue={w.hour}
          />
        </label>
        <button>Save draft and invalidate prior approvals</button>
      </form>
      <h3>Eligible contacts now</h3>
      <p>
        {(
          await query(
            "select channel,count(*) n from eligible($1) group by channel",
            [w.segment],
          )
        )
          .map((r) => `${r.channel}: ${r.n}`)
          .join(" · ") || "No eligible recipients."}
      </p>
      {owner && (
        <>
          <h2>Schedules</h2>
          <p>
            Rules run only on worker invocation or matching database events.
          </p>
          <form action={prepare}>
            <button>Prepare due reports now</button>
          </form>
          <div className="cards">
            {(await query("select * from schedules order by cadence,name")).map(
              (r) => (
                <form className="card" action={toggle} key={r.name}>
                  <small>{r.cadence}</small>
                  <h3>{r.name}</h3>
                  <input type="hidden" name="name" value={r.name} />
                  <button name="enable" value={String(!r.enabled)}>
                    {r.enabled ? "Pause" : "Enable preparation"}
                  </button>
                </form>
              ),
            )}
          </div>
        </>
      )}
      <h2>Execution history</h2>
      {(
        await query(
          `select j.*,snapshot::text detail,(select count(*) from recipients where job=j.id and channel='SMS') sms,(select count(*) from recipients where job=j.id and channel='Email') email from jobs j where $1 or name='Tuesday Giving' order by id desc limit 50`,
          [owner],
        )
      ).map((j) => (
        <details key={j.id} className="panel">
          <summary>
            {j.name} · {new Date(j.created_at).toLocaleDateString("en-US")} ·{" "}
            {j.state}
          </summary>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {JSON.stringify(JSON.parse(j.detail), null, 2)}
          </pre>
          {j.name === "Tuesday Giving" && (
            <>
              <p>
                {j.email} email · {j.sms} SMS · unsent
              </p>
              {j.state === "Prepared" && (
                <form action={review}>
                  <input type="hidden" name="id" value={j.id} />
                  {j.actor !== u &&
                    w.author !== u &&
                    !/\[(VERIFIED|INSERT)/.test(j.detail) && (
                      <button name="decision" value="approve">
                        Approve copy only
                      </button>
                    )}
                  <button name="decision" value="cancel">
                    Cancel
                  </button>
                </form>
              )}
            </>
          )}
        </details>
      ))}
      <p>Only recorded runs appear here.</p>
    </section>
  );
}
