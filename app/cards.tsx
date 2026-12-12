import {
  Home,
  BriefcaseBusiness,
  Shirt,
  HandHeart,
  HeartHandshake,
  UsersRound,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { programs } from "../lib/org";
const icons = {
  Home,
  BriefcaseBusiness,
  Shirt,
  HandHeart,
  HeartHandshake,
  UsersRound,
};
export function Cards({ all = false }: { all?: boolean }) {
  return (
    <div className="cards">
      {programs.slice(0, all ? 6 : 3).map(([slug, title, desc, ico], i) => {
        const Icon = icons[ico];
        return (
          <Link className={"card c" + i} key={slug} href={"/programs/" + slug}>
            <div className="cardtop">
              <span className="icon">
                <Icon size={28} strokeWidth={1.6} />
              </span>
              <ArrowUpRight size={18} />
            </div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </Link>
        );
      })}
    </div>
  );
}
export function Directory() {
  return (
    <section className="program wrap">
      <span className="eyebrow">
        <i /> OUR PROGRAMS
      </span>
      <div className="sectionhead">
        <div>
          <h2>Community in action.</h2>
          <p>Explore the programs at the heart of our work.</p>
        </div>
        <Link className="textlink" href="/programs">
          View all programs <ArrowRight size={17} />
        </Link>
      </div>
      <Cards />
    </section>
  );
}
