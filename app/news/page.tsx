import Link from "next/link";
import { query } from "../../lib/db";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "News & announcements",
  alternates: { canonical: "/news" },
};
export default async function News() {
  const rows = await query(
    "select slug,title,seo from entries where status='Published' and publish_at<=now() order by publish_at desc",
  );
  return (
    <section className="wrap inner">
      <Link href="/">Home</Link> / News<h1>News & announcements.</h1>
      {rows.length ? (
        rows.map((r) => (
          <article className="panel" key={r.slug}>
            <Link href={"/news/" + r.slug}>
              <h3>{r.title}</h3>
            </Link>
            <p>{r.seo}</p>
          </article>
        ))
      ) : (
        <p>No announcements have been published here yet.</p>
      )}
    </section>
  );
}
