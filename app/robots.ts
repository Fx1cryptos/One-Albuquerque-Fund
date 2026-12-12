import { org } from "../lib/org";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/api/"],
    },
    sitemap: org.url + "/sitemap.xml",
  };
}
