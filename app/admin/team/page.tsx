import { prune } from "./retention";
import { websites } from "../../../lib/sites";
import { site } from "./actions";
import { staff, principal } from "../../../lib/auth";
import { roles } from "../../../lib/permissions";
import { query } from "../../../lib/db";
import { assign, decide, destination } from "./actions";
export default async function Team() {
  await staff("team");
  const user = await principal();
  const rows = await query(
    "select m.email,s.role,s.active from staff_roles s join members m on m.id=s.subject order by m.email",
  );
  const settings = await query("select * from org_links");
  return (
    <section className="wrap inner">
      <h1>Staff access.</h1>
      <p>
        Assign roles only to members who have already verified ownership through
        Google. A second owner must approve. Approved changes end existing
        sessions.
      </p>
      <form className="form" action={assign}>
        <label>
          Verified account email
          <input name="email" type="email" required />
        </label>
        <label>
          Role
          <select name="role">
            {roles
              .filter((x) => x !== "SUPER_ADMIN")
              .map((x) => (
                <option key={x}>{x}</option>
              ))}
            <option>Revoke</option>
          </select>
        </label>
        <button>Request access change</button>
      </form>
      {rows.map((r) => (
        <p key={r.email}>
          {r.email} · {r.role} · {r.active ? "Active" : "Revoked"}
        </p>
      ))}
      <h2>Payment settings</h2>
      <p>
        Stripe sandbox only. Approval records intent; settlement stays locked
        until independent provider verification. Never enter bank numbers.
      </p>
      <form action={destination} className="form">
        <label>
          Destination
          <select name="target">
            {(
              await query("select slug,title from campaigns order by title")
            ).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Provider
          <select name="kind">
            <option>Stripe test</option>
            <option>Bank reference</option>
          </select>
        </label>
        <label>
          Account reference (acct_…) or vault alias (vault_name)
          <input required name="ref" />
        </label>
        <button>Request destination review</button>
      </form>
      <h2>Decisions and history</h2>
      {(
        await query(
          `select g.*,m.email requester,t.email account from governance g join members m on m.id=g.maker left join members t on t.id=g.target and g.kind='Role' order by id desc limit 50`,
        )
      ).map((g) => (
        <article className="panel" key={g.id}>
          <strong>
            #{g.id} · {g.kind} · {g.account || g.target}
          </strong>
          <p>
            {g.previous || "Unset"} → {g.proposal} · {g.requester} · {g.state}
          </p>
          {g.state === "Pending" && g.maker !== user?.subject && (
            <form action={decide}>
              <input type="hidden" name="id" value={g.id} />
              <button name="decision" value="approve">
                Approve request
              </button>{" "}
              <button name="decision" value="reject">
                Reject
              </button>
            </form>
          )}
        </article>
      ))}
      <h2>Authorized websites</h2>
      {websites.map(([key, title, url]) => (
        <form className="form" key={key} action={site}>
          <input type="hidden" name="key" value={key} />
          <label>
            {title}
            <input
              type="url"
              required
              name="url"
              defaultValue={settings.find((r) => r.key === key)?.url ?? url}
            />
          </label>
          <button>Save website link</button>
        </form>
      ))}
      <form className="form" action={prune}>
        <h2>Privacy maintenance</h2>
        <p>
          Remove expired sessions, OAuth states, rate-limit windows and
          unconfirmed import previews older than seven days.
        </p>
        <button>Prune expired data</button>
      </form>
    </section>
  );
}
