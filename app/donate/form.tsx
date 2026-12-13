"use client";
import { useActionState, useState } from "react";
import { checkout } from "./actions";
import Link from "next/link";
export function GiftForm({
  slug,
  initial,
  levels = [25, 50, 100, 250],
  requestId,
  ready,
  member,
}: {
  slug: string;
  initial?: string;
  levels?: number[];
  requestId: string;
  ready: boolean;
  member: boolean;
}) {
  const [frequency, setFrequency] = useState(
    initial || (slug === "tuesday" ? "week" : "once"),
  );
  const [amount, set] = useState("50"),
    [message, action, pending] = useActionState(checkout, "");
  return (
    <form
      onSubmit={() => {
        if (localStorage.getItem("fund-analytics") === "yes")
          void fetch("/api/measurement", {
            method: "POST",
            body: JSON.stringify({
              event: "giving_started",
              path: "/donate/" + slug,
            }),
            keepalive: true,
            referrerPolicy: "no-referrer",
          });
      }}
      action={action}
      className="form gift-form"
    >
      <span className="eyebrow">SANDBOX GIVING</span>
      <h2>Choose your gift.</h2>
      <input type="hidden" name="requestId" value={requestId} />
      <input type="hidden" name="campaign" value={slug} />
      <div className="amounts">
        {levels.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={Number(amount) === n}
            onClick={() => set(String(n))}
          >
            ${n}
          </button>
        ))}
      </div>
      <label>
        Amount in US dollars
        <input
          type="number"
          value={amount}
          onChange={(e) => set(e.target.value)}
          name="amount"
          min="1"
          step=".01"
          max="999999.99"
          required
        />
      </label>
      <label>
        Frequency
        <select
          name="frequency"
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
        >
          <option value="once">One time</option>
          <option value="month">Monthly</option>
          <option value="week">Weekly</option>
          <option value="year">Annually</option>
        </select>
      </label>
      {frequency !== "once" && (
        <>
          <label>
            Optional start date (UTC, at least two days ahead)
            <input type="date" name="start" />
          </label>
          <label>
            Optional end date (UTC)
            <input type="date" name="end" />
          </label>
          {frequency === "week" && (
            <label>
              <input
                type="checkbox"
                name="tuesday"
                defaultChecked={slug === "tuesday"}
              />{" "}
              Schedule weekly on Tuesdays
            </label>
          )}
        </>
      )}
      <label>
        <input type="checkbox" name="anonymous" /> Keep my name private in
        public acknowledgments
      </label>
      <label>
        <input type="checkbox" name="marketing" /> I would like fundraising
        updates by email
      </label>
      {ready ? (
        member ? (
          <button disabled={pending} className="btn red">
            Continue to test checkout
          </button>
        ) : (
          <Link href="/account" className="btn red">
            Sign in to give
          </Link>
        )
      ) : (
        <p>
          Payment processing is unavailable. No funds will be collected.{" "}
          <Link href="/contact">Ask about giving</Link>.
        </p>
      )}
      <p role="status">{message}</p>
    </form>
  );
}
