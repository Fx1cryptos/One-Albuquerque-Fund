import { plan } from "../routing";
import { checkin, hours } from "../../account/activity/actions";
import { principal } from "../../../lib/auth";
import { kinds } from "../../../lib/permissions";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { opportunity, review } from "../../account/actions";
import Link from "next/link";
export default async function Opportunities() {
  await staff("opportunities");
  const role = (await principal())!.role,
    allowed = kinds(role);
  const rows = await query(
    "select a.id,a.body,a.status,m.name,o.kind,o.title from applications a join opportunities o on o.id=a.opportunity join members m on m.id=a.owner where o.kind=any($1::text[]) and a.status<>'Draft' order by a.updated_at desc limit 100",
    [kinds((await principal())!.role)],
  );
  return (
    <section className="wrap inner">
      <Link href="/admin">← Staff workspace</Link>
      <h1>Opportunities.</h1>
      {role !== "GRANT_REVIEWER" && (
        <form className="form" action={opportunity}>
          <h2>Publish an opportunity</h2>
          <label>
            Category
            <select name="kind">
              {allowed.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input required name="title" maxLength={180} />
          </label>
          <label>
            Reviewed description and eligibility
            <textarea required maxLength={6000} name="description" />
          </label>
          <label>
            Application deadline
            <input type="date" required name="deadline" />
          </label>
          <button>Approve and publish to member accounts</button>
        </form>
      )}
      {allowed.includes("Event") && (
        <form className="form" action={checkin}>
          <h2>Event check-in</h2>
          <label>
            Admission code
            <input name="code" required />
          </label>
          <button>Check in attendee</button>
        </form>
      )}
      <h2>Calendar and deadlines</h2>
      {(
        await query(
          "select *,to_char(event_at at time zone 'America/Denver','YYYY-MM-DD\"T\"HH24:MI') local_time from opportunities where kind=any($1::text[]) order by deadline desc limit 60",
          [allowed],
        )
      ).map((o) => (
        <article className="panel" key={o.id}>
          <h3>{o.title}</h3>
          <p>
            {o.kind} · applications due{" "}
            {new Date(o.deadline).toISOString().slice(0, 10)}
          </p>
          {o.kind === "Event" && (
            <form action={plan} className="form">
              <input name="id" type="hidden" value={o.id} />
              <label>
                Event start · Albuquerque time
                <input
                  type="datetime-local"
                  name="time"
                  required
                  defaultValue={o.local_time || ""}
                />
              </label>
              <label>
                Budget in whole USD
                <input
                  type="number"
                  min="0"
                  name="budget"
                  required
                  defaultValue={o.budget ? Number(o.budget) / 100 : ""}
                />
              </label>
              <button>Save event plan</button>
            </form>
          )}
        </article>
      ))}
      <h2>Application queue</h2>
      {!rows.length && <p>No submitted applications.</p>}
      {rows.map((r) => (
        <article className="panel" key={r.id}>
          <h3>
            {r.title} · {r.name}
          </h3>
          <p>{r.body}</p>
          {r.kind === "Volunteer" && r.status === "Approved" && (
            <form className="form" action={hours}>
              <input type="hidden" name="id" value={r.id} />
              <label>
                Service date
                <input type="date" name="day" required />
              </label>
              <label>
                Verified minutes
                <input
                  type="number"
                  name="minutes"
                  min="1"
                  max="1440"
                  required
                />
              </label>
              <button>Record attendance</button>
            </form>
          )}
          <small>
            {r.status} · {r.id}
          </small>
          <form action={review}>
            <input type="hidden" name="id" value={r.id} />
            {(r.status === "Submitted"
              ? ["Under review"]
              : r.status === "Under review" && role !== "GRANT_REVIEWER"
                ? ["Information requested", "Approved", "Declined"]
                : []
            ).map((v) => (
              <button name="status" value={v} key={v}>
                {v}
              </button>
            ))}
          </form>
        </article>
      ))}
    </section>
  );
}
