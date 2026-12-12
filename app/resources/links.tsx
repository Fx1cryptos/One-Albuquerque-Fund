import { websites, approvedUrl } from "../../lib/sites";
import { query } from "../../lib/db";
import { ArrowUpRight } from "lucide-react";
export async function Sites() {
  const rows = await query("select key,url from org_links");
  return (
    <div className="site-links">
      {websites.map(([key, title, url]) => (
        <a
          key={key}
          className={"btn " + (key === "hub" ? "red" : "white")}
          href={approvedUrl(key, rows.find((r) => r.key === key)?.url ?? url)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={title + " (opens in a new tab)"}
        >
          {title}
          <ArrowUpRight size={14} />
        </a>
      ))}
    </div>
  );
}
