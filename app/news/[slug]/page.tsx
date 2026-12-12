import { cache } from "react";
import { query } from "../../../lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
export const dynamic = "force-dynamic";
const read = cache(async (slug: string) => {
  const r = (
    await query(
      "select title,body,seo from entries where slug=$1 and status='Published' and publish_at<=now()",
      [slug],
    )
  )[0];
  if (!r) notFound();
  return r;
});
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params,
    r = await read(slug);
  return {
    title: r.title,
    description: r.seo,
    alternates: { canonical: "/news/" + slug },
  };
}
export default async function Article({ params }: Props) {
  const r = await read((await params).slug);
  return (
    <article className="wrap inner">
      <Link href="/news">News & announcements</Link>
      <h1>{r.title}</h1>
      <p style={{ whiteSpace: "pre-wrap" }}>{r.body}</p>
    </article>
  );
}
