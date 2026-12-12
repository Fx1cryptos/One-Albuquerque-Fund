"use client";
import { useActionState } from "react";
import { checkMailchimp, generate } from "./actions";
export function CheckAudience() {
  const [msg, a, p] = useActionState(checkMailchimp, "");
  return (
    <form action={a}>
      <button disabled={p}>Test audience access</button>
      <p role="status">{msg}</p>
    </form>
  );
}
export function Generate({ id }: { id: string }) {
  const [msg, a, p] = useActionState(generate, "");
  return (
    <form action={a}>
      <input type="hidden" name="id" value={id} />
      <label>
        Approved provider{" "}
        <select name="provider">
          <option value="ollama">Self-hosted Ollama</option>
          <option value="gemini">Google Gemini</option>
        </select>
      </label>
      <p>Only the selected approved public source will be sent.</p>
      <button disabled={p}>Generate review draft</button>
      {msg && (
        <p role="status">
          <b>AI-assisted draft / result:</b> {msg}
        </p>
      )}
    </form>
  );
}
export function SyncInbox() {
  const [msg, a, p] = useActionState(syncInbox, "");
  return (
    <>
      <form action={a}>
        <button disabled={p}>Synchronize mailbox changes</button>
        <p role="status">{msg}</p>
      </form>
      <form action={resetCursor}>
        <button>Reset history checkpoint</button>
      </form>
    </>
  );
}
import { syncInbox, resetCursor } from "./actions";
