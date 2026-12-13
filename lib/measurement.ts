export function publicEvent(page: string, event: string) {
  if (typeof page !== "string" || typeof event !== "string") return null;
  if (!["campaign_view", "giving_started"].includes(event)) return null;
  if (
    !/^\/donate\/(general|tuesday|clothing|housing|youth|workforce|community-support|givingtuesday-\d{4})$/.test(
      page,
    )
  )
    return null;
  return { name: event, params: { campaign_id: page.split("/")[2] } };
}
