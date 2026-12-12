import { staff } from "../../../../lib/auth";
import { query } from "../../../../lib/db";
import { conversation } from "../../../../lib/providers";
import Link from "next/link";
import { EmailHelper } from "./helper";
export default async function Thread({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const u = await staff("communications"),
    { id } = await params;
  const msgs = await conversation(u, id).catch(() => null);
  if (msgs)
    await query(
      "insert into audit(actor,action,record) values($1,'view correspondence',$2)",
      [u, id],
    );
  return (
    <section className="wrap inner">
      <Link href="/admin/operations">← Directory inbox</Link>
      <h1>Conversation.</h1>
      {!msgs ? (
        <p>Mailbox access unavailable.</p>
      ) : (
        <>
          {msgs.map((m) => (
            <article className="panel" key={m.id}>
              <h3>{m.subject}</h3>
              <p>
                From: {m.from} · To: {m.to}
              </p>
              <small>{m.time}</small>
              <p style={{ whiteSpace: "pre-wrap" }}>
                {m.body || "No supported plain text part."}
              </p>
            </article>
          ))}
          {process.env.ALLOW_PRIVATE_OLLAMA === "1" ? (
            <EmailHelper id={id} />
          ) : (
            <p>Private AI processing requires an approved self-hosted model.</p>
          )}
        </>
      )}
    </section>
  );
}
