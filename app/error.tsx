"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="wrap inner">
      <h1>Unable to finish.</h1>
      <p>
        Please check your information and try again, or contact the directory
        team.
      </p>
      <button className="btn white" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
