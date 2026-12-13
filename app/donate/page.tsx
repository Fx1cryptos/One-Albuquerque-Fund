import { query } from "../../lib/db";
import Link from "next/link";
import { Inquiry } from "../forms";
import { Heart, CalendarHeart, HandHeart, ArrowUpRight } from "lucide-react";
export const metadata = {
  title: "Ways to give",
  alternates: { canonical: "/donate" },
};
export default async function Giving() {
  const active = await query(
    "select slug,title,kind from campaigns where state='Open' order by (slug='general') desc,title",
  );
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
        {active.map(({ slug, title, kind }, i) => {
          const desc =
            slug === "general"
              ? "Give the Fund flexibility to support approved community priorities."
              : slug === "tuesday"
                ? "One Albuquerque. One Community. One Opportunity to Give Back."
                : kind === "GivingTuesday"
                  ? "Join the annual generosity campaign."
                  : "Direct your gift to this area of the Fund’s charitable work.";
          const Icon =
            slug === "general"
              ? Heart
              : slug === "tuesday" || kind === "GivingTuesday"
                ? CalendarHeart
                : HandHeart;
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
