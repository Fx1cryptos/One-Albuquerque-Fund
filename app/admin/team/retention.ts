"use server";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { revalidatePath } from "next/cache";
export async function prune() {
  const u = await staff("team");
  await query(
    "with a as(delete from member_sessions where expires<now()),b as(delete from sessions where expires<now()),c as(delete from oauth_states where expires<now()),d as(delete from limits where until_at<now()),e as(delete from imports where status='Preview' and created_at <now()-interval '7 days') insert into audit(actor,action,record) values($1,'prune expired access and abandoned previews','privacy maintenance')",
    [u],
  );
  revalidatePath("/admin/team");
}
