"use server";
import { object } from "../../../lib/storage";
import { randomUUID } from "node:crypto";
import { requireMember } from "../../../lib/member";
import { query, limit } from "../../../lib/db";
import { revalidatePath } from "next/cache";
export async function uploadDoc(d: FormData) {
  const m = await requireMember(),
    file = d.get("file");
  if (
    !(file instanceof File) ||
    !file.size ||
    file.size > 512000 ||
    !(await limit("docs:" + m.id, 5))
  )
    throw Error("Upload unavailable");
  const data = Buffer.from(await file.arrayBuffer());
  if (data.subarray(0, 5).toString() !== "%PDF-") throw Error("PDF required");
  const id = randomUUID(),
    key =
      process.env.SUPABASE_URL || process.env.SUPABASE_SERVICE_ROLE_KEY
        ? id + ".pdf"
        : null;
  if (key) await object(key, data);
  await query(
    "with doc as(insert into documents(id,owner_id,payload,object_key) values($1,$2,$3,$4) returning id) insert into audit(actor,action,record) select $2,'upload private document',id::text from doc",
    [id, m.id, key ? null : data, key],
  );
  revalidatePath("/account/documents");
}
