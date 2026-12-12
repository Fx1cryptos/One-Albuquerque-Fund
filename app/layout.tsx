import "./style.css";
import Image from "next/image";
import { Sites } from "./resources/links";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "./header";
import { Install } from "./install";
import { org } from "../lib/org";
export const metadata: Metadata = {
  openGraph: {
    siteName: org.name,
    type: "website",
    images: ["/community.webp"],
  },
  metadataBase: new URL(org.url),
  title: {
    default: "One Albuquerque Fund | Community Hub",
    template: "%s | One Albuquerque Fund",
  },
  description:
    "Discover One Albuquerque Fund programs and ways to give, volunteer and support your community.",
  icons: { icon: "/icon-192.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Header />
        <Install />
        <main id="content">{children}</main>
        <footer>
          <div className="wrap footer-sites">
            <Image
              src="/logo.webp"
              width={105}
              height={72}
              alt="One Albuquerque Fund"
            />
            <div>
              <h2>Fund websites & resources</h2>
              <p>
                The Digital Hub is the Fund’s primary application. The City
                initiative is an external resource.
              </p>
            </div>
            <Sites />
          </div>
          <div className="wrap foot">
            <div>
              <strong>One Albuquerque Fund</strong>
              <p>Albuquerque, New Mexico</p>
              <a href={"mailto:" + org.email}>{org.email}</a>
            </div>
            <div>
              <b>Community directory</b>
              <Link href="/account">Community account</Link>
              {[
                "grants",
                "sponsors",
                "events",
                "news",
                "reports",
                "recipients",
                "faq",
              ].map((s) => (
                <Link href={"/" + s} key={s}>
                  {s}
                </Link>
              ))}
            </div>
            <div>
              <b>Connect with us</b>
              {org.socials.map(([l, u]) => (
                <a
                  key={u}
                  href={u}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={l + " (opens in a new tab)"}
                >
                  {l} ↗
                </a>
              ))}
            </div>
            <div>
              <b>Information</b>
              {["contact", "privacy", "terms", "accessibility"].map((s) => (
                <Link key={s} href={"/" + s}>
                  {s}
                </Link>
              ))}
            </div>
          </div>
          <div className="wrap legal">
            <p>
              Independent charitable organization. This is not a City-operated
              portal.
            </p>
            <p>© 2026 One Albuquerque Fund. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
