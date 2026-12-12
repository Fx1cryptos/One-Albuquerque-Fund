import { Sites } from "../resources/links";
import { notFound } from "next/navigation";
import Link from "next/link";
import { programs, sections, org } from "../../lib/org";
import { Inquiry } from "../forms";
type Props = { params: Promise<{ path: string[] }> };
function get(p: string[]) {
  const item =
    p.length === 1 && Object.hasOwn(sections, p[0])
      ? sections[p[0]]
      : p.length === 2 && p[0] === "programs"
        ? programs.find(([id]) => id === p[1])?.slice(1, 3)
        : null;
  if (!item) notFound();
  return item;
}
export async function generateMetadata({ params }: Props) {
  const { path } = await params;
  const [title, description] = get(path);
  return {
    title,
    description,
    alternates: { canonical: "/" + path.join("/") },
  };
}
export default async function Page({ params }: Props) {
  const { path } = await params;
  const [title, description] = get(path);
  return (
    <section className="wrap inner">
      <Link className="crumb" href="/">
        Home
      </Link>{" "}
      /{" "}
      {path.length === 2 && (
        <>
          <Link href="/programs">Programs</Link> /{" "}
        </>
      )}
      {title}
      <h1>{title}.</h1>
      <p>{description}</p>
      {path[0] === "about" && (
        <>
          <h2>Our website directory</h2>
          <Sites />
          <Link href="/resources">Explore external resources →</Link>
        </>
      )}
      {["grants", "volunteer", "sponsors", "events"].includes(path[0]) && (
        <p>
          <Link href="/account">Open your community account →</Link>
        </p>
      )}
      {path[0] === "contact" && <a href={"mailto:" + org.email}>{org.email}</a>}
      {path.length === 2 ||
      [
        "grants",
        "donate",
        "sponsors",
        "volunteer",
        "contact",
        "events",
      ].includes(path[0]) ? (
        <Inquiry topic={path.at(-1)!} />
      ) : (
        <p>
          <Link href="/contact">Contact the directory team →</Link>
        </p>
      )}
    </section>
  );
}
