"use server";
import { staff } from "../../../lib/auth";
import { query, limit } from "../../../lib/db";
import { field } from "../../../lib/rules";
import { audiences, draft } from "../../../lib/providers";
import { revalidatePath } from "next/cache";
export async function disconnect() {
  const u = await staff("communications");
  await query(
    "with m as(delete from mail_tokens where actor=$1 returning actor) insert into audit(actor,action,record) select actor,'disconnect mailbox','Google' from m",
    [u],
  );
  revalidatePath("/admin/operations");
}
export async function checkMailchimp() {
  await staff("communications");
  try {
    const data = await audiences();
    return (
      "API verified: " +
      data.total_items +
      " audiences. " +
      data.lists.map((l: { name: string }) => l.name).join(", ")
    );
  } catch {
    return "Audience read failed. Check credentials, data center and permissions.";
  }
}
export async function source(d: FormData) {
  const u = await staff("communications");
  const file = d.get("document");
  let body = String(d.get("body") || "").trim();
  if (file instanceof File && file.size) {
    if (file.size > 40000 || !file.name.toLowerCase().endsWith(".txt") || body)
      throw Error("Choose one plain-text source");
    body = new TextDecoder("utf-8", { fatal: true })
      .decode(await file.arrayBuffer())
      .trim();
  }
  if (!body || body.length > 10000 || body.includes("\0"))
    throw Error("Invalid source");
  await query(
    "with s as (insert into sources(title,body) values($1,$2) returning id) insert into audit(actor,action,record) select $3,'create source',id::text from s",
    [field(d, "title", 150), body, u],
  );
  revalidatePath("/admin/operations");
}
export async function status(d: FormData) {
  const u = await staff("communications"),
    v = field(d, "state", 20);
  if (!["Approved", "Retired"].includes(v)) throw Error();
  await query(
    "with s as (update sources set status=$2 where id=$1 and status<> 'Retired' returning id) insert into audit(actor,action,record) select $3,'source '||$2,id::text from s",
    [field(d, "id", 16), v, u],
  );
  revalidatePath("/admin/operations");
}
export async function generate(_: string, d: FormData) {
  const u = await staff("communications"),
    id = field(d, "id", 16),
    p = field(d, "provider", 20);
  if (!["ollama", "gemini"].includes(p)) return "Unknown provider.";
  const s = (
    await query(
      "select title,body from sources where id=$1 and status='Approved'",
      [id],
    )
  )[0];
  if (!s) return "Approve the public source first.";
  if (!(await limit("ai:" + u, 25))) return "Generation limit reached.";
  await query("insert into audit(actor,action,record) values($1,$2,$3)", [
    u,
    "request public source draft: " + p,
    id,
  ]);
  try {
    return (await draft(p, s.title, s.body)) || "No draft returned.";
  } catch {
    return "Generation failed. Check model configuration and provider availability.";
  }
}
export async function syncInbox() {
  const u = await staff("communications");
  try {
    return await syncHistory(u);
  } catch {
    return "Mailbox synchronization failed. Check consent and try again.";
  }
}
export async function resetCursor() {
  const u = await staff("communications");
  await query(
    "with old as(delete from mailbox_cursor where actor=$1 returning actor) insert into audit(actor,action,record) select actor,'reset gmail history','directory mailbox' from old",
    [u],
  );
  revalidatePath("/admin/operations");
}
import { syncHistory } from "../../../lib/providers";
