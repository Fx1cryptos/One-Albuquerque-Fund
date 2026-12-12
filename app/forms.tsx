"use client";
import { useActionState } from "react";
import { inquire, login } from "./actions";
export function Inquiry({ topic }: { topic: string }) {
  const [msg, action, pending] = useActionState(inquire, "");
  return (
    <form className="form" action={action}>
      <h3>Send an inquiry</h3>
      <p>Please leave out financial, medical and other sensitive details.</p>
      <input type="hidden" name="topic" value={topic} />
      <label>
        Your name
        <input required name="name" autoComplete="name" maxLength={100} />
      </label>
      <label>
        Email address
        <input
          required
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
        />
      </label>
      <label>
        How can we help?
        <textarea required name="message" maxLength={2000} rows={4} />
      </label>
      <button className="btn red" disabled={pending}>
        {pending ? "Saving…" : "Submit inquiry"}
      </button>
      <p role="status">{msg}</p>
    </form>
  );
}
export function Login() {
  const [msg, action, pending] = useActionState(login, "");
  return (
    <form className="form" action={action}>
      <label>
        Staff email
        <input name="email" type="email" required autoComplete="username" />
      </label>
      <label>
        Password
        <input
          type="password"
          required
          name="password"
          autoComplete="current-password"
        />
      </label>
      <button className="btn red" disabled={pending}>
        Sign in
      </button>
      <p role="status">{msg}</p>
    </form>
  );
}
