import { capabilities } from "../../../lib/cloud";
import { evaluate } from "./actions";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import Link from "next/link";
import { createAgent, toggle } from "./actions";
import { Run } from "./run";
export default async function Agents({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const actor = await staff("communications"),
    search = ((await searchParams).search || "").trim().slice(0, 100);
  const agents = await query("select * from agents order by id desc limit 100"),
    sources = (
      await query(
        "select id,title from sources where status='Approved' and ($1='' or to_tsvector('english',title||' '||body) @@ plainto_tsquery('english',$1)) order by id desc limit 100",
        [search],
      )
    ).map((s) => ({ id: s.id, title: s.title })),
    runs = await query(
      "select r.*,a.name,s.title,s.status source_status from agent_runs r join agents a on a.id=r.agent join sources s on s.id=r.source where r.actor=$1 order by r.id desc limit 50",
      [actor],
    );
  return (
    <section className="wrap inner">
      <Link href="/admin/operations">← Knowledge center</Link>
      <h1>One ABQ AI Intelligence Centre.</h1>
      <p>
        One ABQ Agent · public knowledge only. Never enter donor, case,
        financial or confidential information.
      </p>
      <form className="form">
        <label>
          Search approved evidence
          <input name="search" defaultValue={search} />
        </label>
        <button>Find sources</button>
        <p>{sources.length} approved matches</p>
      </form>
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
          Specialty
          <select name="capability">
            {capabilities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Model service
          <select name="provider">
            <option value="gemini">Gemini</option>
            <option value="cloud">One ABQ Agent · Cloud Run adapter</option>
            <option value="ollama">Self-hosted Ollama</option>
          </select>
        </label>
        <button>Create paused agent</button>
      </form>
      {agents.map((a) => (
        <article className="panel" key={a.id}>
          <h3>{a.name}</h3>
          <p>
            {a.capability} · {a.task} · {a.provider} ·{" "}
            {a.enabled ? "Enabled" : "Paused"}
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
      <h2>Your conversations and evaluations</h2>
      {runs.map((r) => (
        <article className="panel" key={r.id}>
          <h3>
            {r.name} · {r.status}
          </h3>
          <small>
            Source #{r.source}: {r.title} · {r.source_status} ·{" "}
            {r.tokens ?? "Unreported"} tokens
          </small>
          <p>{r.question}</p>
          {r.answer && (
            <>
              <p>AI-assisted draft: {r.answer}</p>
              <form action={evaluate}>
                <input type="hidden" name="id" value={r.id} />
                <button name="rating" value="Useful">
                  Useful
                </button>{" "}
                <button name="rating" value="Needs correction">
                  Needs correction
                </button>{" "}
                {r.evaluation}
              </form>
            </>
          )}
        </article>
      ))}
      {!runs.length && <p>No agent runs yet.</p>}
    </section>
  );
}
