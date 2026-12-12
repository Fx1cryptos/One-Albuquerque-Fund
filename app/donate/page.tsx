import { query } from "../../lib/db";
import Link from "next/link";
import { Inquiry } from "../forms";
import { Heart, CalendarHeart, HandHeart, ArrowUpRight } from "lucide-react";
export const metadata = {
  title: "Ways to give",
  alternates: { canonical: "/donate" },
};
export default async function Giving() {
  const annual = await query(
    "select slug,title from campaigns where kind='GivingTuesday' and state='Open' order by day desc",
  );
  return (
    <section className="wrap inner">
      <span className="eyebrow">ONE ALBUQUERQUE FUND · GIVING</span>
      <h1>Give with purpose.</h1>
      <p>
        Choose where you want to direct your support. Explore the Fund’s
        destinations and one-time or recurring giving options.
      </p>
      <div className="cards">
        {[
          [
            "general",
            "General Fund",
            "Support the Fund’s overall charitable mission and approved initiatives.",
            Heart,
          ],
          [
            "community-support",
            "Children & community support",
            "Designate your support for approved initiatives serving children, families and vulnerable community members.",
            HandHeart,
          ],
          ...annual.map((r) => [
            r.slug,
            r.title,
            "An annual celebration of generosity.",
            CalendarHeart,
          ]),
        ].map((row, i) => {
          const [slug, title, desc] = row as string[],
            Icon = i === 0 ? Heart : i === 1 ? HandHeart : CalendarHeart;
          return (
            <Link className={"card c" + i} key={slug} href={"/donate/" + slug}>
              <div className="cardtop">
                <span className="icon">
                  <Icon />
                </span>
                <ArrowUpRight />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </Link>
          );
        })}
      </div>
      {!annual.length && (
        <article className="panel">
          <h3>GivingTuesday</h3>
          <p>
            GivingTuesday is an annual campaign. The Fund has not opened an
            annual campaign in this hub yet. Weekly recurring giving is a
            separate option.
          </p>
        </article>
      )}
      <Inquiry topic="donate" />
    </section>
  );
}
