"use server";
import { staff } from "../../../lib/auth";
import { field } from "../../../lib/rules";
import { previewCsv } from "../../../lib/imports";
import { query } from "../../../lib/db";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
export async function upload(_: string, d: FormData) {
  const u = await staff("directory"),
    f = d.get("file");
  if (
    !(f instanceof File) ||
    f.size > 700000 ||
    !f.name.toLowerCase().endsWith(".csv")
  )
    return "Choose a CSV file under 700 KB.";
  let data;
  try {
    data = previewCsv(
      await f.text(),
      field(d, "emailColumn", 100),
      field(d, "nameColumn", 100),
    );
  } catch (e) {
    return e instanceof Error &&
      /^(Invalid name or email at row \d+|Check column names\.|No contacts found\.|Expected a header and up to 5,000 rows\.)$/.test(
        e.message,
      )
      ? e.message
      : "CSV could not be read. Check its formatting and mapped columns.";
  }
  const id = randomUUID();
  await query(
    "insert into imports(id,owner,filename,records) values($1,$2,$3,$4::jsonb)",
    [id, u, f.name.slice(0, 200), JSON.stringify(data.records)],
  );
  redirect("/admin/contacts?preview=" + id + "&duplicates=" + data.duplicates);
}
export async function confirm(d: FormData) {
  const u = await staff("directory"),
    id = field(d, "id", 36);
  await query(
    "with batch as(select id,records,filename from imports where id=$1 and owner=$2 and status='Preview' for update), new as(insert into contacts(email,name,kind,source) select c.email,c.name,'Community contact','Import '||batch.id::text from batch,jsonb_to_recordset(batch.records) as c(email text,name text) on conflict(email) do nothing returning id), done as(update imports set status='Completed',records='[]',added=(select count(*) from new) where id in(select id from batch) returning id) insert into audit(actor,action,record) select $2,'confirm CRM import',id::text from done",
    [id, u],
  );
  redirect("/admin/contacts");
}
import { revalidatePath } from "next/cache";
export async function saveContact(d: FormData) {
  const u = await staff("directory"),
    id = d.get("id") || null,
    email = field(d, "email", 254).toLowerCase(),
    phone = String(d.get("phone") || "").trim() || null;
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    (phone && !/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(phone))
  )
    throw Error("Check address and phone");
  const change = id
    ? `update contacts set name=$1,phone=$3,organization=$4,kind=$5,tags=$6 where id=$8 and email=$2`
    : `insert into contacts(name,email,phone,organization,kind,tags,source) values($1,$2,$3,$4,$5,$6,'Manual') on conflict do nothing`;
  const rows = await query(
    `with c as(${change} returning id) insert into audit(actor,action,record) select $7,'save contact',id::text from c returning id`,
    [
      field(d, "name", 150),
      email,
      phone,
      String(d.get("organization") || "").slice(0, 160),
      field(d, "kind", 80),
      String(d.get("tags") || "").slice(0, 300),
      u,
      ...(id ? [id] : []),
    ],
  );
  if (!rows.length) throw Error("Check for duplicate email or phone.");
  revalidatePath("/admin/contacts");
}
export async function permission(d: FormData) {
  const u = await staff("directory"),
    allow = d.get("choice") === "allow",
    channel = field(d, "channel", 5);
  const rows = await query(
    `with c as(select * from contacts where id=$1 for update),p as(insert into permissions_log(contact,channel,address,allowed,evidence,actor) select id,$2,case when $2='Email' then email else phone end,$3,$4,$5 from c where ($2='Email' and (not $3 or not exists(select from suppressions where email=c.email))) or ($2='SMS' and phone is not null and (not $3 or not exists(select from sms_blocks where phone=c.phone))) returning *),e as(insert into suppressions(email,source) select address,evidence from p where not allowed and channel='Email' on conflict do nothing),s as(insert into sms_blocks(phone,reason) select address,evidence from p where not allowed and channel='SMS' on conflict do nothing),m as(update contacts set consent=case when $3 then 'Granted' else 'Suppressed' end where id in(select contact from p where channel='Email')),g as(update gifts set marketing=false where owner_id in(select id from members where lower(email) in(select address from p where channel='Email' and not allowed))) insert into audit(actor,action,record) select actor,channel||case when allowed then ' opt-in' else ' suppression' end,id::text from p returning id`,
    [field(d, "id", 20), channel, allow, field(d, "source", 200), u],
  );
  if (!rows.length) throw Error("Address missing or suppressed.");
  revalidatePath("/admin/contacts");
}
