"use server";
import { staff } from "../../../lib/auth";
import { field } from "../../../lib/rules";
import { query } from "../../../lib/db";
import { request } from "../../../lib/providers";
import { revalidatePath } from "next/cache";
export async function syncAudience(d: FormData) {
  const u = await staff("communications"),
    dc = process.env.MAILCHIMP_DC,
    key = process.env.MAILCHIMP_API_KEY,
    list = process.env.MAILCHIMP_AUDIENCE_ID;
  if (!key || !/^us\d+$/.test(dc ?? "") || !list)
    throw Error("Mailchimp requires an authorized audience.");
  const page = Number(field(d, "page", 7));
  if (!Number.isInteger(page) || page < 1 || page > 10000)
    throw Error("Invalid page");
  const data = await request(
    "https://" +
      dc +
      ".api.mailchimp.com/3.0/lists/" +
      encodeURIComponent(list) +
      "/members?count=100&offset=" +
      (page - 1) * 100 +
      "&fields=members.email_address,members.status,total_items",
    {
      headers: {
        Authorization: "Basic " + Buffer.from("hub:" + key).toString("base64"),
      },
    },
  );
  const blocked = data.members
    .filter((m: { status: string }) =>
      ["unsubscribed", "cleaned", "archived"].includes(m.status),
    )
    .map((m: { email_address: string }) => m.email_address.toLowerCase());
  await query(
    "with rows as(select unnest($1::text[]) email),s as(insert into suppressions(email,source) select email,'Mailchimp' from rows on conflict do nothing),c as(update contacts set consent='Suppressed' where email in(select email from rows)),g as(update gifts set marketing=false where owner_id in(select id from members where lower(email) in(select email from rows))) insert into audit(actor,action,record) values($2,'read audience suppression page',$3)",
    [blocked, u, String(page)],
  );
  revalidatePath("/admin/outreach");
}
export async function prepareMailchimp(d: FormData) {
  const u = await staff("communications"),
    id = field(d, "id", 16),
    dc = process.env.MAILCHIMP_DC,
    key = process.env.MAILCHIMP_API_KEY,
    list = process.env.MAILCHIMP_AUDIENCE_ID;
  if (!/^us\d+$/.test(dc ?? "") || !key || !list)
    throw Error("Audience configuration required.");
  const row = (
    await query(
      "update campaign_drafts set status='Preparing in Mailchimp' where id=$1 and status='Approved' returning *",
      [id],
    )
  )[0];
  if (!row) throw Error("An approved draft is required.");
  const headers = {
      Authorization: "Basic " + Buffer.from("hub:" + key).toString("base64"),
      "Content-Type": "application/json",
    },
    base = "https://" + dc + ".api.mailchimp.com/3.0/campaigns";
  try {
    const draft = await request(base, {
      method: "POST",
      headers,
      body: JSON.stringify({
        type: "regular",
        recipients: { list_id: list },
        settings: {
          title: "Fund " + row.campaign + " · draft " + id,
          subject_line: row.kind + " · One Albuquerque Fund",
          from_name: "One Albuquerque Fund",
          reply_to: org.email,
        },
      }),
    });
    await query("update campaign_drafts set external_id=$2 where id=$1", [
      id,
      draft.id,
    ]);
    const res = await fetch(
      base + "/" + encodeURIComponent(draft.id) + "/content",
      {
        method: "PUT",
        headers,
        body: JSON.stringify({ plain_text: row.body }),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!res.ok) throw Error();
    await query(
      "with c as(update campaign_drafts set status='Mailchimp draft' where id=$1 returning id) insert into audit(actor,action,record) select $2,'save remote campaign draft',id::text from c",
      [id, u],
    );
  } catch {
    await query(
      "update campaign_drafts set status='Needs reconciliation' where id=$1",
      [id],
    );
  }
  revalidatePath("/admin/outreach");
}
import { org } from "../../../lib/org";
