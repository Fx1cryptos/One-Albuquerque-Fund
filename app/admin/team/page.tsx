import { prune } from "./retention";
import { websites } from "../../../lib/sites";
import { site } from "./actions";
import { staff } from "../../../lib/auth";
import { roles } from "../../../lib/permissions";
import { query } from "../../../lib/db";
import { assign } from "./actions";
export default async function Team() {
  await staff("team");
  const rows = await query(
    "select m.email,s.role,s.active from staff_roles s join members m on m.id=s.subject order by m.email",
  );
  const settings = await query("select * from org_links");
  return (
    <section className="wrap inner">
      <h1>Staff access.</h1>
      <p>
        Assign roles only to members who have already verified ownership through
        Google. Revocation takes effect on the next protected request.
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
        <button>Apply access change</button>
      </form>
      {rows.map((r) => (
        <p key={r.email}>
          {r.email} · {r.role} · {r.active ? "Active" : "Revoked"}
        </p>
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
