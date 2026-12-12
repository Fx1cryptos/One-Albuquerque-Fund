"use client";
import { useActionState } from "react";
import { assist } from "./mail-action";
export function EmailHelper({ id }: { id: string }) {
  const [result, action, pending] = useActionState(assist, "");
  return (
    <form className="form" action={action}>
      <h3>Email assistant</h3>
      <input type="hidden" name="id" value={id} />
      <p>Send this conversation’s plain text to the approved private model.</p>
      <button name="task" value="Summary" disabled={pending}>
        Summarize
      </button>{" "}
      <button name="task" value="Reply draft" disabled={pending}>
        Draft reply for review
      </button>
      <p role="status">AI-assisted · {result || "Awaiting request"}</p>
    </form>
  );
}
