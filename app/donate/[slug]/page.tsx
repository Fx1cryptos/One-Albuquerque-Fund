import { randomUUID } from "node:crypto";
import { Measurement } from "../measurement";
import { query } from "../../../lib/db";
import { notFound } from "next/navigation";
import { member } from "../../../lib/member";
import { sandboxReady } from "../../../lib/payments";
import { cash } from "../../../lib/giving";
import { GiftForm } from "../form";
import Link from "next/link";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const { slug } = await params;
  const r = (
    await query(
      "select title from campaigns where slug=$1 and state not in ('Draft','Archived')",
      [slug],
    )
  )[0];
  if (!r) notFound();
  return { title: r.title, alternates: { canonical: "/donate/" + slug } };
}
export default async function Page({ params }: P) {
  const { slug } = await params,
    c = (
      await query(
        "select *,greatest(0,day-current_date) remaining from campaigns where slug=$1 and state not in ('Draft','Archived')",
        [slug],
      )
    )[0];
  if (!c) notFound();
  const m = await member(),
    [prefs] = await query(
      "select frequency from member_preferences where subject=$1 and campaign=$2",
      [m?.id || null, slug],
    ),
    [w] = await query("select levels from weekly");
  const [net] = await query(
    "select coalesce(sum(l.cents-coalesce(v.cents,0)),0) total from gifts g join gift_ledger l on l.gift=g.id left join gift_reversals v on v.payment=l.id where campaign=$1",
    [slug],
  );
  return (
    <section className="wrap inner">
      <Link href="/donate">← Ways to give</Link>
      <h1>{c.title}.</h1>
      <p>
        {slug === "tuesday"
          ? "One Albuquerque. One Community. One Opportunity to Give Back. Weekly Tuesday gifts are separate from annual GivingTuesday."
          : c.kind === "General"
            ? "Unrestricted support for the Fund’s approved charitable work."
            : c.kind === "Community"
              ? "Designated support for approved charitable initiatives, essential supplies, clothing assistance and educational support."
              : "An annual GivingTuesday campaign. Weekly and monthly giving are separate recurring options."}
      </p>
      {c.goal && (
        <p>
          Sandbox progress: {cash(+net.total)} of {cash(+c.goal)}{" "}
          <progress
            aria-label="Test progress"
            value={+net.total}
            max={+c.goal}
          />
        </p>
      )}
      {c.day && (
        <p>
          Campaign day: {new Date(c.day).toISOString().slice(0, 10)} ·{" "}
          {c.remaining} days to go
        </p>
      )}
      {c.state === "Open" ? (
        <GiftForm
          requestId={randomUUID()}
          slug={slug}
          ready={sandboxReady()}
          member={!!m}
          initial={prefs?.frequency}
          levels={
            slug === "tuesday" ? w.levels.split(",").map(Number) : undefined
          }
        />
      ) : (
        <p>Campaign status: {c.state}</p>
      )}
      <p>
        Tax treatment depends on individual circumstances. This test service
        does not issue charitable tax acknowledgments.
      </p>
      <p>
        Cancel a plan in <Link href="/account/giving">giving history</Link>. For
        refund review, <Link href="/contact">contact the Fund</Link> with the
        receipt reference.
      </p>
      <Measurement slug={slug} />
    </section>
  );
}
