import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import Link from "next/link";
import { createAgent, toggle } from "./actions";
import { Run } from "./run";
export default async function Agents() {
  await staff("communications");
  const agents = await query("select * from agents order by id desc limit 100"),
    sources = (
      await query(
        "select id,title from sources where status='Approved' order by id desc limit 100",
      )
    ).map((s) => ({ id: s.id, title: s.title })),
    runs = await query(
      "select r.id,r.status,a.name,s.title from agent_runs r join agents a on a.id=r.agent join sources s on s.id=r.source order by r.id desc limit 50",
    );
  return (
    <section className="wrap inner">
      <Link href="/admin/operations">← Knowledge center</Link>
      <h1>Agent center.</h1>
      <p>
        Agents can read one approved public source and draft a response. Every
        execution is initiated by staff; no publishing, payment, email or
        decision tools are available.
      </p>
      <form className="form" action={createAgent}>
        <label>
          Agent name
          <input required name="name" maxLength={120} />
        </label>
        <label>
          Responsibility
          <select name="task">
            {["Summary", "Caption", "Briefing"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Model service
          <select name="provider">
            <option value="ollama">Self-hosted Ollama</option>
            <option value="gemini">Gemini</option>
          </select>
        </label>
        <button>Create paused agent</button>
      </form>
      {agents.map((a) => (
        <article className="panel" key={a.id}>
          <h3>{a.name}</h3>
          <p>
            {a.task} · {a.provider} · {a.enabled ? "Enabled" : "Paused"}
          </p>
          <form action={toggle}>
            <input type="hidden" name="id" value={a.id} />
            <button name="enabled" value={a.enabled ? "false" : "true"}>
              {a.enabled ? "Pause" : "Enable"}
            </button>
          </form>
          {a.enabled && <Run id={a.id} sources={sources} />}
        </article>
      ))}
      <h2>Recent runs</h2>
      {runs.map((r) => (
        <p key={r.id}>
          {r.name} · {r.title} · {r.status}
        </p>
      ))}
      {!runs.length && <p>No agent runs yet.</p>}
    </section>
  );
}
