import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, HeartHandshake, MoveUpRight } from "lucide-react";
import { Directory } from "./cards";
import { org } from "../lib/org";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="heroInner wrap">
          <div className="copy">
            <span className="eyebrow">
              <i /> ONE ALBUQUERQUE FUND
            </span>
            <h1>
              One city.
              <br />
              Many ways to
              <br />
              <em>give back.</em>
            </h1>
            <p>
              Connecting people, resources, and opportunities to build a
              stronger, more compassionate Albuquerque.
            </p>
            <div className="actions">
              <Link className="btn red" href="/programs">
                Explore programs <ArrowRight size={17} />
              </Link>
              <Link className="btn white" href="/volunteer">
                <HeartHandshake size={18} /> Get involved
              </Link>
            </div>
          </div>
          <figure className="photo">
            <Image
              src="/community.webp"
              alt="Community members gathered at the One Albuquerque sculpture"
              fill
              priority
              sizes="(max-width: 780px) 100vw, 52vw"
            />
            <figcaption>
              <MapPin size={15} /> Albuquerque, NM
            </figcaption>
          </figure>
        </div>
      </section>
      <div className="ribbon">
        <div className="wrap">
          <span className="stamp">
            ONE ABQ <b>✳</b>
          </span>
          <p>An independent charitable organization serving Albuquerque.</p>
          <Link href="/mission">
            Our mission <MoveUpRight size={14} />
          </Link>
        </div>
      </div>
      <Directory />
      <aside className="weekly wrap">
        <div>
          <span className="eyebrow">ONE ABQ TUESDAY GIVING</span>
          <h2>Give back every Tuesday.</h2>
          <p>Choose a weekly gift to support the Fund’s charitable work.</p>
        </div>
        <Link className="btn red" href="/donate/tuesday">
          Explore Tuesday Giving <ArrowRight size={18} />
        </Link>
      </aside>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: org.name,
            url: org.url,
            logo: org.url + "/logo.webp",
          }),
        }}
      />
    </>
  );
}
