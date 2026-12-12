"use server";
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
  await query(
    "with doc as(insert into documents(id,owner_id,payload) values($1,$2,$3) returning id) insert into audit(actor,action,record) select $2,'upload private document',id::text from doc",
    [randomUUID(), m.id, data],
  );
  revalidatePath("/account/documents");
}
