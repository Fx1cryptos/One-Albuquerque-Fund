import { Edit } from "./edit";
import Link from "next/link";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { Upload } from "./upload";
import { confirm } from "./actions";
export default async function Contacts({
  searchParams,
}: {
  searchParams: Promise<{
    preview?: string;
    duplicates?: string;
    q?: string;
    page?: string;
  }>;
}) {
  const u = await staff("directory"),
    s = await searchParams,
    page = Math.max(1, Math.min(100000, parseInt(s.page ?? "1") || 1)),
    q = (s.q ?? "").slice(0, 200),
    rows = await query(
      "select c.*, (select string_agg(channel||': '||evidence||' · '||at::date,', ') from permissions_log where contact=c.id) evidence,(select string_agg(channel,', ') from eligible('') where contact=c.id) eligible from contacts c where email ilike $1 or name ilike $1 or kind ilike $1 or tags ilike $1 or organization ilike $1 order by id desc limit 26 offset $2",
      ["%" + q + "%", (page - 1) * 25],
    );
  const batch =
    s.preview && /^[\da-f-]{36}$/i.test(s.preview)
      ? (
          await query(
            "select filename,jsonb_array_length(records) as total,(select count(*) from jsonb_array_elements(records) r join contacts c on c.email=r->>'email') as existing,records->0 as sample from imports where id=$1 and owner=$2 and status='Preview'",
            [s.preview, u],
          )
        )[0]
      : null;
  return (
    <section className="wrap inner">
      <Link href="/admin">← Staff workspace</Link>
      <h1>Contact directory.</h1>
      <Edit />
      <a download="contacts.csv" href="/admin/contacts/export">Export directory CSV</a>
      <Upload />
      {batch && (
        <form className="form" action={confirm}>
          <h3>{batch.filename}</h3>
          <p>
            {batch.total} unique addresses · {batch.existing} already in
            directory · {parseInt(s.duplicates ?? "0") || 0} repeated file rows
          </p>
          <p>First mapped contact: {JSON.stringify(batch.sample)}</p>
          <input name="id" type="hidden" value={s.preview} />
          <button>Confirm import</button>
        </form>
      )}
      <form className="form">
        <label>
          Search contacts
          <input name="q" defaultValue={q} />
        </label>
        <button>Search</button>
      </form>
      {rows.slice(0, 25).map((r) => (
        <article className="panel" key={r.id}>
          <h3>{r.name}</h3>
          <p>
            {r.email} · {r.kind}
          </p>
          <small>
            Marketing consent: {r.consent} · {r.source}
          </small>
          <p>
            Eligible: {r.eligible || "No channels"} · {r.evidence}
          </p>
          <Edit row={r} />
        </article>
      ))}
      {!rows.length && <p>No contacts found.</p>}
      {page > 1 && (
        <Link href={{ query: { q, page: page - 1 } }}>Previous page </Link>
      )}
      {rows.length > 25 && (
        <Link href={{ query: { q, page: page + 1 } }}>Next page</Link>
      )}
      <h2>Import history</h2>
      {(
        await query(
          "select filename,status,added from imports where owner=$1 order by created_at desc limit 25",
          [u],
        )
      ).map((r, i) => (
        <p key={i}>
          {r.filename} · {r.status} · {r.added} added
        </p>
      ))}
    </section>
  );
}
