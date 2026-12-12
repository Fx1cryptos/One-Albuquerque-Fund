"use client";
import { useEffect, useState } from "react";
export function Measurement({ slug }: { slug: string }) {
  const [enabled, set] = useState(false);
  useEffect(() => {
    const allowed = localStorage.getItem("fund-analytics") === "yes";
    if (allowed)
      void fetch("/api/measurement", {
        method: "POST",
        body: JSON.stringify({
          event: "campaign_view",
          path: "/donate/" + slug,
        }),
        referrerPolicy: "no-referrer",
      });
  }, [slug, enabled]);
  return (
    <details>
      <summary>Optional campaign analytics</summary>
      <p>Share anonymous campaign usage without donor or payment details.</p>
      <button
        onClick={() => {
          localStorage.setItem("fund-analytics", "yes");
          document.cookie = "fund_analytics=yes; Path=/; SameSite=Strict";
          set(true);
        }}
      >
        Allow analytics
      </button>{" "}
      <button
        onClick={() => {
          localStorage.removeItem("fund-analytics");
          document.cookie =
            "fund_analytics=; Max-Age=0; Path=/; SameSite=Strict";
          set(false);
        }}
      >
        Decline / withdraw
      </button>
    </details>
  );
}
