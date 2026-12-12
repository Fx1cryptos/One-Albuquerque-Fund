import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { org } from "../../../lib/org";
import { saveEntry, transition, socialDraft } from "./actions";
import Link from "next/link";
export default async function Editor() {
  await staff("content");
  const entries = await query(
      "select * from entries order by id desc limit 100",
    ),
    posts = await query("select * from posts order by scheduled limit 100");
  return (
    <section className="wrap inner">
      <Link href="/admin">← Staff workspace</Link>
      <h1>Publishing desk.</h1>
      <form className="form" action={saveEntry}>
        <h2>New content revision</h2>
        <label>
          Title
          <input name="title" required maxLength={150} />
        </label>
        <label>
          URL slug
          <input
            name="slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={80}
          />
        </label>
        <label>
          Page content
          <textarea name="body" required rows={6} maxLength={20000} />
        </label>
        <label>
          Search description
          <input name="seo" required maxLength={250} />
        </label>
        <label>
          Publish from (UTC)
          <input name="publishAt" type="datetime-local" required />
        </label>
        <button>Save draft</button>
      </form>
      <h2>Revision history</h2>
      <p>
        Review the full text before approval. Archive the published revision
        before replacing it.
      </p>
      {entries.map((r) => (
        <article className="panel" key={r.id}>
          <small>
            {r.slug} · revision {r.id} · {r.status}
          </small>
          <h3>{r.title}</h3>
          <p>{r.body}</p>
          <p>{r.seo}</p>
          {r.status !== "Archived" && (
            <form action={transition}>
              <input type="hidden" name="id" value={r.id} />
              <button
                name="state"
                value={
                  r.status === "Draft"
                    ? "Approved"
                    : r.status === "Approved"
                      ? "Published"
                      : "Archived"
                }
              >
                {r.status === "Draft"
                  ? "Approve revision"
                  : r.status === "Approved"
                    ? "Publish on scheduled date"
                    : "Archive and unpublish"}
              </button>
            </form>
          )}
        </article>
      ))}
      <form className="form" action={socialDraft}>
        <h2>Social planning</h2>
        <label>
          Profile
          <select name="platform">
            {org.socials.map(([n]) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Draft caption
          <textarea required name="body" maxLength={4000} />
        </label>
        <label>
          Planned date
          <input name="scheduled" type="date" required />
        </label>
        <button>Add to content calendar</button>
      </form>
      {posts.map((r) => (
        <article className="panel" key={r.id}>
          <small>
            {new Date(r.scheduled).toISOString().slice(0, 10)} · {r.platform} ·{" "}
            {r.status}
          </small>
          <p>{r.body}</p>
        </article>
      ))}
    </section>
  );
}
