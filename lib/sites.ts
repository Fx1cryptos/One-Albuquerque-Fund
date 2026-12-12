export const websites = [
  ["hub", "Visit Our Main Digital Hub", "https://onealbuquerquefund.com"],
  [
    "previous",
    "Visit Our Previous Fund Website",
    "https://onealbuquerquefund.org/",
  ],
  [
    "initiative",
    "One Albuquerque Initiative",
    "https://www.cabq.gov/one-albuquerque",
  ],
  [
    "additional",
    "Additional Fund Website",
    "https://site-2u4w0t6z9.godaddysites.com",
  ],
] as const;
export function approvedUrl(key: string, value: string) {
  const row = websites.find(([k]) => k === key);
  if (!row) throw Error("Unknown website");
  const url = new URL(value);
  if (
    url.origin !== new URL(row[2]).origin ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (key === "hub" && url.pathname !== "/")
  )
    throw Error("Use the authorized HTTPS website.");
  return url.href;
}

export const legacyResources = [
  [
    "Meetings and agendas",
    "https://onealbuquerquefund.org/meetings-and-agendas",
  ],
  [
    "Historical grant awardees",
    "https://onealbuquerquefund.org/grant-awardees",
  ],
] as const;
