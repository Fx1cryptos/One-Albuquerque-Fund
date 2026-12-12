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
