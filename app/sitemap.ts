import { query } from "../lib/db";
export const dynamic = "force-dynamic";
import { org, sections, programs } from "../lib/org";
export default async function sitemap() {
  return [
    "",
    "/programs",
    "/resources",
    ...(
      await query(
        "select slug from campaigns where state not in ('Draft','Archived')",
      )
    ).map((r) => "/donate/" + r.slug),
    ...(
      await query(
        "select slug from entries where status='Published' and publish_at<=now()",
      )
    ).map((r) => "/news/" + r.slug),
    ...Object.keys(sections).map((k) => "/" + k),
    ...programs.map(([id]) => "/programs/" + id),
  ].map((path) => ({ url: org.url + path }));
}
