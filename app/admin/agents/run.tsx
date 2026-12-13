"use client";
import { useActionState } from "react";
import { run } from "./actions";
export function Run({
  id,
  sources,
}: {
  id: string;
  sources: { id: string; title: string }[];
}) {
  const [msg, a, p] = useActionState(run, "");
  return (
    <form action={a}>
      <input type="hidden" name="id" value={id} />
      <label>
        Approved public source{" "}
        <select name="source" required>
          {sources.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Public question (optional)
        <textarea name="question" maxLength={500} />
      </label>
      <button disabled={p || !sources.length}>Run supervised draft</button>
      {msg && <p>AI-assisted result · {msg}</p>}
    </form>
  );
}
