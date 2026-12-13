"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  ArrowUpRight,
  Heart,
  ChevronDown,
  Menu,
  X,
  UserRound,
} from "lucide-react";
export function Header() {
  const [open, set] = useState(""),
    [mobile, m] = useState(false);
  const groups = [
    [
      "About us",
      [
        ["About the Fund", "/about"],
        ["Our mission", "/mission"],
        ["Community impact", "/impact"],
        ["Leadership", "/leadership"],
        ["Reports", "/reports"],
      ],
    ],
    [
      "Our programs",
      [
        ["Program directory", "/programs"],
        ["Housing assistance", "/programs/housing"],
        ["Workforce support", "/programs/workforce"],
        ["Grants & funding", "/grants"],
      ],
    ],
    [
      "Get involved",
      [
        ["Volunteer", "/volunteer"],
        ["Become a sponsor", "/sponsors"],
        ["Tuesday Giving", "/donate/tuesday"],
        ["Ways to give", "/donate"],
      ],
    ],
  ] as const;
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set("");
          m(false);
        }
      }}
    >
      <div className="utility">
        <div className="wrap">
          <span>
            <MapPin size={13} /> Albuquerque, New Mexico
          </span>
          <Link href="/account">
            <UserRound size={13} /> My account <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>
      <div className="nav wrap">
        <Link href="/" aria-label="One Albuquerque Fund home">
          <Image
            src="/logo.webp"
            width={104}
            height={72}
            alt="One Albuquerque Fund"
            priority
          />
        </Link>
        <button
          className="hamb"
          aria-label="Toggle navigation"
          aria-expanded={mobile}
          onClick={() => m(!mobile)}
        >
          {mobile ? <X /> : <Menu />}
        </button>
        <nav
          className={mobile ? "show" : ""}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) set("");
          }}
        >
          {groups.map(([label, links]) => (
            <div className="group" key={label}>
              <button
                aria-expanded={open === label}
                onClick={() => set(open === label ? "" : label)}
              >
                {label}
                <ChevronDown size={14} />
              </button>
              {open === label && (
                <div className="drop">
                  {links.map(([l, u]) => (
                    <Link
                      key={u}
                      href={u}
                      onClick={() => {
                        set("");
                        m(false);
                      }}
                    >
                      {l}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {[
            ["Events", "/events"],
            ["Contact", "/contact"],
          ].map(([l, u]) => (
            <Link key={u} href={u} onClick={() => m(false)}>
              {l}
            </Link>
          ))}
        </nav>
        <Link className="btn red donate" href="/donate">
          <Heart size={16} /> Donate
        </Link>
      </div>
    </header>
  );
}
