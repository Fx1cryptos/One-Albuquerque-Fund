import { Cards } from "../cards";
import Link from "next/link";
export const metadata = {
  title: "Program directory",
  alternates: { canonical: "/programs" },
};
export default function Programs() {
  return (
    <section className="wrap inner">
      <Link className="crumb" href="/">
        Home
      </Link>{" "}
      / Programs<h1>Program directory.</h1>
      <p>Find ways to support and participate in the Fund’s work.</p>
      <Cards all />
    </section>
  );
}
