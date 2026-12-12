"use server";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { field } from "../../../lib/rules";
import { revalidatePath } from "next/cache";
export async function saveEntry(d: FormData) {
  const u = await staff("content"),
    slug = field(d, "slug", 80);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Error("Invalid slug");
  await query(
    "with e as(insert into entries(slug,title,body,seo,publish_at) values($1,$2,$3,$4,$5) returning id) insert into audit(actor,action,record) select $6,'create revision',id::text from e",
    [
      slug,
      field(d, "title", 150),
      field(d, "body", 20000),
      field(d, "seo", 250),
      field(d, "publishAt", 30),
      u,
    ],
  );
  revalidatePath("/admin/editor");
}
export async function transition(d: FormData) {
  const u = await staff("content"),
    v = field(d, "state", 20),
    id = field(d, "id", 16);
  const from: Record<string, string> = {
    Approved: "Draft",
    Published: "Approved",
    Archived: "Published",
  };
  if (!Object.hasOwn(from, v)) throw Error("Unknown transition");
  await query(
    "with e as(update entries set status=$2 where id=$1 and status=$3 returning id) insert into audit(actor,action,record) select $4,'content '||$2,id::text from e",
    [id, v, from[v], u],
  );
  revalidatePath("/admin/editor");
  revalidatePath("/news");
}
export async function socialDraft(d: FormData) {
  const u = await staff("content");
  await query(
    "with p as(insert into posts(platform,body,scheduled) values($1,$2,$3) returning id) insert into audit(actor,action,record) select $4,'draft social post',id::text from p",
    [
      field(d, "platform", 50),
      field(d, "body", 4000),
      field(d, "scheduled", 10),
      u,
    ],
  );
  revalidatePath("/admin/editor");
}
