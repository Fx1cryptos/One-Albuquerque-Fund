import { requireMember } from "../../../lib/member";
import { query } from "../../../lib/db";
import { ticket, progress } from "./actions";
export default async function Activity() {
  const m = await requireMember(),
    rows = await query(
      "select a.id,o.kind,o.title,t.code,t.checked,(select sum(minutes) from volunteer_service where application=a.id) minutes from applications a join opportunities o on o.id=a.opportunity left join admissions t on t.application=a.id where a.owner=$1 and a.status='Approved'",
      [m.id],
    );
  return (
    <section className="wrap inner">
      <h1>Your activity.</h1>
      {!rows.length && <p>No approved applications.</p>}
      {rows.map((a) => (
        <article className="panel" key={a.id}>
          <small>{a.kind}</small>
          <h3>{a.title}</h3>
          {a.kind === "Volunteer" ? (
            <p>{a.minutes || 0} verified service minutes.</p>
          ) : a.kind === "Event" ? (
            a.code ? (
              <p>
                Admission: {a.code} ·{" "}
                {a.checked ? "Checked in" : "Ready for check-in"}
              </p>
            ) : (
              <form action={ticket}>
                <input type="hidden" name="id" value={a.id} />
                <button>Issue admission code</button>
              </form>
            )
          ) : (
            <form className="form" action={progress}>
              <input type="hidden" name="id" value={a.id} />
              <label>
                Progress report
                <textarea name="report" required maxLength={3000} />
              </label>
              <button>Submit progress report</button>
            </form>
          )}
        </article>
      ))}
    </section>
  );
}
