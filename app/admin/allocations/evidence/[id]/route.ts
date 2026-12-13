import { object } from "../../../../../lib/storage";
import { staff } from "../../../../../lib/auth";
import { query } from "../../../../../lib/db";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const u = await staff("approve"),
    { id } = await params;
  if (!/^\d{1,16}$/.test(id)) return new Response(null, { status: 404 });
  const r = (
    await query(
      "select d.object_key,d.payload from documents d join beneficiary_partners p on p.evidence=d.id where p.id=$1",
      [id],
    )
  )[0];
  if (!r) return new Response(null, { status: 404 });
  await query(
    "insert into audit(actor,action,record) values($1,'review partner evidence',$2)",
    [u, id],
  );
  return new Response(
    r.object_key
      ? await object(r.object_key)
      : Buffer.from(r.payload as unknown as Uint8Array),
    {
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "application/octet-stream",
        "Content-Disposition": "attachment; filename=evidence.pdf",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
