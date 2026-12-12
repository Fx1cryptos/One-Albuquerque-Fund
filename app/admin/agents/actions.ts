"use server";
import { staff } from "../../../lib/auth";
import { query, limit } from "../../../lib/db";
import { field } from "../../../lib/rules";
import { draft } from "../../../lib/providers";
import { revalidatePath } from "next/cache";
export async function createAgent(d: FormData) {
  const u = await staff("communications");
  await query(
    "with a as(insert into agents(name,task,provider) values($1,$2,$3) returning id) insert into audit(actor,action,record) select $4,'create paused agent',id::text from a",
    [field(d, "name", 120), field(d, "task", 16), field(d, "provider", 10), u],
  );
  revalidatePath("/admin/agents");
}
export async function toggle(d: FormData) {
  const u = await staff("communications");
  await query(
    "with a as(update agents set enabled=$2 where id=$1 returning id) insert into audit(actor,action,record) select $3,'set agent enabled '||$2::text,id::text from a",
    [field(d, "id", 16), d.get("enabled") === "true", u],
  );
  revalidatePath("/admin/agents");
}
export async function run(_: string, d: FormData) {
  const u = await staff("communications"),
    id = field(d, "id", 16),
    s = field(d, "source", 16);
  if (!(await limit("agent:" + u, 25))) return "Usage limit reached.";
  const r = (
    await query(
      "with input as(select a.id,a.task,a.provider,s.id as sid,s.title,s.body from agents a,sources s where a.id=$1 and a.enabled and s.id=$2 and s.status='Approved'), job as(insert into agent_runs(agent,source,actor) select id,sid,$3 from input returning id) select job.id as run,input.* from job,input",
      [id, s, u],
    )
  )[0];
  if (!r) return "Agent paused or source not approved.";
  try {
    const text = await draft(r.provider, r.title, r.body, r.task);
    if (!text) throw Error();
    await query("update agent_runs set status='Completed' where id=$1", [
      r.run,
    ]);
    return text + " (Source: " + r.title + ")";
  } catch {
    await query("update agent_runs set status='Failed' where id=$1", [r.run]);
    return "Provider unavailable.";
  } finally {
    revalidatePath("/admin/agents");
  }
}
