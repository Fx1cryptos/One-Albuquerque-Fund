"use client";
import { useActionState } from "react";
import { verify } from "./actions";
export function Verify() {
  const [s, a, p] = useActionState(verify, "");
  return (
    <form className="form" action={a}>
      <label>
        Authenticator or recovery code
        <input
          name="code"
          required
          autoComplete="one-time-code"
          maxLength={40}
        />
      </label>
      <button disabled={p}>Verify</button>
      <p role="status">{s}</p>
    </form>
  );
}
