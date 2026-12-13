import { Services } from "./services";
import { claim } from "./routing";
import { Overview } from "./overview";
import { permits } from "../../lib/permissions";
import { principal, staff } from "../../lib/auth";
import { query } from "../../lib/db";
import { categories } from "../../lib/rules";
import { org } from "../../lib/org";
import { Login } from "../forms";
import Link from "next/link";
import { logout, newInvoice, resolveInquiry } from "../actions";
const tabs = ["overview", "directory", "finance", "integrations", "audit"];
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string; page?: string }>;
}) {
  const user = await principal();
  if (!user)
    return (
      <section className="wrap inner">
        <span className="eyebrow">STAFF ACCESS</span>
        <h1>Staff workspace.</h1>
        <p>Sign in with your authorized staff account.</p>
        <Link href="/account/security">Verify staff second factor</Link>
        <Login />
        <p>
          <Link href="/account/login">
            Sign in with your authorized Google account
          </Link>
        </p>
      </section>
    );
  const s = await searchParams,
    tab = tabs.includes(s.tab ?? "") ? (s.tab ?? "overview") : "overview",
    page = Math.min(100000, Math.max(1, Number.parseInt(s.page ?? "1") || 1)),
    q = (s.q ?? "").slice(0, 200);
  await staff(tab === "integrations" ? "communications" : tab);
  const rows =
    tab === "directory"
      ? await query(
          "select * from inquiries where name ilike $1 or email ilike $1 or topic ilike $1 order by created_at desc limit 26 offset $2",
          ["%" + q + "%", (page - 1) * 25],
        )
      : tab === "finance"
        ? await query(
            "select * from invoices order by id desc limit 26 offset $1",
            [(page - 1) * 25],
          )
        : tab === "audit"
          ? await query(
              "select * from audit order by id desc limit 26 offset $1",
              [(page - 1) * 25],
            )
          : [];
  return (
    <section className="wrap inner">
      <span className="eyebrow">ONE ABQ · ADMINISTRATION</span>
      <h1>Staff workspace.</h1>
      <form action={logout}>
        <button>Sign out</button>
      </form>
      <p>
        {permits(user.role, "team") && (
          <Link href="/admin/team">Manage staff · </Link>
        )}
        {permits(user.role, "fundraising") && (
          <Link href="/admin/fundraising">Fundraising center · </Link>
        )}
        {[
          [
            "communications",
            "/admin/automation",
            "Tuesday Giving and automation",
          ],
          ["communications", "/admin/agents", "AI Intelligence Centre"],
          ["communications", "/admin/outreach", "Campaign communications"],
          [
            "communications",
            "/admin/operations",
            "Communications and AI knowledge center",
          ],
          ["content", "/admin/editor", "Publishing desk"],
          ["opportunities", "/admin/opportunities", "Opportunities"],
          ["directory", "/admin/contacts", "Contacts and consent"],
        ]
          .filter(([perm]) => permits(user.role, perm))
          .map(([, url, title]) => (
            <Link key={url} href={url}>
              {title} →{" "}
            </Link>
          ))}
      </p>
      <div className="actions tabs">
        {tabs
          .filter((t) =>
            permits(user.role, t === "integrations" ? "communications" : t),
          )
          .map((t) => (
            <Link
              className={"btn " + (tab === t ? "red" : "white")}
              href={"/admin?tab=" + t}
              key={t}
            >
              {t}
            </Link>
          ))}
      </div>
      {tab === "overview" &&
        user.subject &&
        (
          await query(
            "select * from alerts where subject=$1 order by id desc limit 6",
            [user.subject],
          )
        ).map((a) => (
          <p className="panel" key={a.id}>
            {new Date(a.created_at).toLocaleString("en-US")} · {a.message}
          </p>
        ))}
      {tab === "overview" && <Overview role={user.role} />}
      {tab === "directory" && (
        <>
          <form className="form">
            <input type="hidden" name="tab" value="directory" />
            <label>
              Search contacts or topics
              <input name="q" defaultValue={q} />
            </label>
            <button>Search directory</button>
          </form>
          {rows.slice(0, 25).map((r) => (
            <article className="panel" key={r.id}>
              <h3>{r.name}</h3>
              <p>
                {r.email} · {r.topic} · {r.status}
              </p>
              <p>{r.message}</p>
              {r.status === "New" && user.subject && (
                <>
                  {r.assigned_to && (
                    <p>
                      {r.assigned_to === user.subject
                        ? "Assigned to you"
                        : "Assigned to staff"}
                    </p>
                  )}
                  {(!r.assigned_to ||
                    r.assigned_to === user.subject ||
                    user.role === "SUPER_ADMIN") && (
                    <form action={claim}>
                      <input type="hidden" name="id" value={r.id} />
                      <button>
                        {r.assigned_to ? "Release inquiry" : "Assign to me"}
                      </button>
                    </form>
                  )}
                </>
              )}
              {r.status === "New" && (
                <form action={resolveInquiry}>
                  <input type="hidden" name="id" value={r.id} />
                  <button>Mark resolved</button>
                </form>
              )}
            </article>
          ))}
        </>
      )}
      {tab === "finance" && (
        <>
          <form className="form" action={newInvoice}>
            <h2>Draft an invoice</h2>
            <label>
              Customer or organization
              <input required name="customer" maxLength={160} />
            </label>
            <label>
              Invoice category
              <select name="category">
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Item description
              <input required name="description" maxLength={500} />
            </label>
            <label>
              Quantity
              <input
                type="number"
                required
                name="quantity"
                min="1"
                max="9999"
                defaultValue="1"
              />
            </label>
            <label>
              Unit price (USD)
              <input
                name="price"
                type="number"
                step=".01"
                min="0"
                max="999999.99"
                required
              />
            </label>
            <label>
              Due date
              <input name="due" type="date" required />
            </label>
            <button className="btn red">Save draft</button>
          </form>
          {rows.slice(0, 25).map((r) => (
            <article className="panel" key={r.id}>
              <Link href={"/admin/invoices/" + r.id}>
                INV-{String(r.id).padStart(6, "0")} · {r.customer} · {r.state}
              </Link>
            </article>
          ))}
        </>
      )}
      {tab === "audit" &&
        rows.slice(0, 25).map((r) => (
          <p key={r.id}>
            {new Date(r.at).toLocaleString("en-US", { timeZone: "UTC" })} UTC ·{" "}
            {r.actor} · {r.action} · {r.record}
          </p>
        ))}
      {["directory", "finance", "audit"].includes(tab) && !rows.length && (
        <p>No records found.</p>
      )}
      {page > 1 && (
        <Link href={{ pathname: "/admin", query: { tab, q, page: page - 1 } }}>
          Previous page{" "}
        </Link>
      )}
      {rows.length > 25 && (
        <Link href={{ pathname: "/admin", query: { tab, q, page: page + 1 } }}>
          Next page
        </Link>
      )}
      {tab === "integrations" && (
        <>
          <article className="panel">
            <h2>Service directory</h2>
            <p>Database: responding</p>
            <Services />
          </article>
          <article className="panel">
            <h3>Social accounts</h3>
            {org.socials.map(([l, u]) => (
              <p key={u}>
                <a href={u}>{l}</a> · link supplied, identity unverified
              </p>
            ))}
          </article>
        </>
      )}
    </section>
  );
}
