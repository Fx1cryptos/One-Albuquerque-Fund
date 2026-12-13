import { SyncInbox } from "./controls";
import Link from "next/link";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { gmail, googleReady } from "../../../lib/providers";
import { source, status, disconnect } from "./actions";
import { CheckAudience, Generate } from "./controls";
export default async function Operations({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cursor?: string }>;
}) {
  const user = await staff("communications"),
    s = await searchParams,
    q = (s.q ?? "").slice(0, 200);
  const mailbox = await gmail(user, q, (s.cursor ?? "").slice(0, 1000)).catch(
    () => false as const,
  );
  if (mailbox)
    await query(
      "insert into audit(actor,action,record) values($1,'view mailbox','directory mailbox')",
      [user],
    );
  const sources = await query(
    "select * from sources order by id desc limit 100",
  );
  return (
    <section className="wrap inner">
      <Link href="/admin">← Staff workspace</Link>
      <h1>Operations center.</h1>
      <p>
        <Link href="/admin/agents">Manage AI agents →</Link>
      </p>
      <article className="panel">
        <h2>Directory inbox</h2>
        {mailbox === null ? (
          googleReady() ? (
            <Link href="/admin/oauth/start">Authorize directory mailbox</Link>
          ) : (
            <p>OAuth setup required.</p>
          )
        ) : (
          <>
            <SyncInbox />
            <form action={disconnect}>
              <button>Disconnect locally</button>
            </form>
            {mailbox === false ? (
              <p>
                Synchronization failed. Check consent and provider availability.
              </p>
            ) : (
              <>
                <form>
                  <label>
                    Search mail <input name="q" defaultValue={q} />
                  </label>
                  <button>Search</button>
                </form>
                {mailbox.items.map(
                  (m: {
                    id: string;
                    thread: string;
                    subject: string;
                    from: string;
                    at: string;
                  }) => (
                    <p key={m.id}>
                      <Link
                        href={"/admin/thread/" + encodeURIComponent(m.thread)}
                      >
                        {m.subject}
                      </Link>
                      <br />
                      {m.from} · {m.at}
                    </p>
                  ),
                )}
                {!mailbox.items.length && <p>No matching messages.</p>}
                {mailbox.next && (
                  <Link
                    href={{
                      pathname: "/admin/operations",
                      query: { q, cursor: mailbox.next },
                    }}
                  >
                    More messages
                  </Link>
                )}
              </>
            )}
          </>
        )}
      </article>
      <article className="panel">
        <h2>Mailchimp audiences</h2>
        <CheckAudience />
      </article>
      <form className="form" action={source}>
        <h2>Knowledge center</h2>
        <p>
          Use public organizational material only. Each correction creates a new
          source; retire the earlier one.
        </p>
        <label>
          Source title and version
          <input name="title" required maxLength={150} />
        </label>
        <label>
          Source material
          <textarea name="body" maxLength={10000} />
        </label>
        <label>
          Or upload a public policy (.txt, up to 10,000 characters)
          <input type="file" accept=".txt" name="document" />
        </label>
        <button>Save draft source</button>
      </form>
      {sources.map((s) => (
        <article className="panel" key={s.id}>
          <h3>
            {s.title} · {s.status}
          </h3>
          <p>{s.body}</p>
          {s.status !== "Retired" && (
            <form action={status}>
              <input type="hidden" name="id" value={s.id} />
              {s.status === "Draft" && (
                <button name="state" value="Approved">
                  Approve for public AI use
                </button>
              )}
              <button name="state" value="Retired">
                Retire
              </button>
            </form>
          )}
          {s.status === "Approved" && <Generate id={s.id} />}
        </article>
      ))}
    </section>
  );
}
