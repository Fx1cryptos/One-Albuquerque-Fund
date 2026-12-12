import Link from "next/link";
import { member, memberReady } from "../../lib/member";
import { query } from "../../lib/db";
import { leave, apply } from "./actions";
export const metadata = {
  title: "Community account",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function Account() {
  const m = await member();
  return (
    <section className="wrap inner">
      <span className="eyebrow">COMMUNITY PORTAL</span>
      <h1>Your Fund account.</h1>
      {!m ? (
        <>
          <p>Sign in to save applications and track requests.</p>
          {memberReady() ? (
            <Link className="btn white" href="/account/login">
              Continue with Google
            </Link>
          ) : (
            <p>
              Community sign-in is awaiting configuration.{" "}
              <Link href="/contact">Contact the Fund</Link> for help.
            </p>
          )}
        </>
      ) : (
        <>
          <p>
            {m.name} · {m.email}
          </p>
          <form action={leave}>
            <button>Sign out</button>
          </form>
          <p>
            <Link href="/account/giving">Giving history and subscriptions</Link>{" "}
            · <Link href="/account/documents">Private documents</Link> ·{" "}
            <Link href="/account/security">Staff verification</Link> ·{" "}
            <Link href="/admin">Staff workspace</Link>
          </p>
          <p>
            <Link href="/account/activity">
              Approved activities, reports and event admissions →
            </Link>
          </p>
          <h2>Opportunities</h2>
          <p>
            Only published opportunities and your own applications appear here.
          </p>
          {(
            await query(
              "select o.*,a.body,a.status,a.id as reference from opportunities o left join applications a on o.id=a.opportunity and a.owner=$1 where (o.published and o.deadline>=current_date) or a.id is not null order by o.deadline",
              [m.id],
            )
          ).map((r) => (
            <article className="panel" key={r.id}>
              <small>
                {r.kind} · deadline{" "}
                {new Date(r.deadline).toISOString().slice(0, 10)}
              </small>
              <h3>{r.title}</h3>
              <p>{r.description}</p>
              {r.reference && (
                <p>
                  Reference {r.reference} · {r.status}
                </p>
              )}
              {!r.status ||
              ["Draft", "Information requested"].includes(r.status) ? (
                <form className="form" action={apply}>
                  <input type="hidden" name="opportunity" value={r.id} />
                  <label>
                    Your statement
                    <textarea
                      name="body"
                      required
                      maxLength={5000}
                      defaultValue={r.body}
                    />
                  </label>
                  {r.kind === "Volunteer" && (
                    <label>
                      <input type="checkbox" required name="adult" /> I am 18 or
                      older. For youth participation, a guardian should contact
                      the Fund.
                    </label>
                  )}
                  <button name="state" value="Draft">
                    Save draft
                  </button>{" "}
                  <button name="state" value="Submitted">
                    Submit for review
                  </button>
                </form>
              ) : (
                <p>{r.body}</p>
              )}
            </article>
          ))}
        </>
      )}
    </section>
  );
}
