import { object } from "../../../../lib/storage";
import { requireMember } from "../../../../lib/member";
import { query } from "../../../../lib/db";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const m = await requireMember(),
    { id } = await params;
  if (!/^[\da-f-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  const r = (
    await query(
      "select object_key,payload from documents where id=$1 and owner_id=$2",
      [id, m.id],
    )
  )[0];
  if (!r) return new Response(null, { status: 404 });
  await query(
    "insert into audit(actor,action,record) values($1,'download private document',$2)",
    [m.id, id],
  );
  return new Response(
    r.object_key
      ? await object(r.object_key)
      : Buffer.from(r.payload as unknown as Uint8Array),
    {
      headers: {
        "Cache-Control": "private,no-store",
        "Content-Type": "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "attachment; filename=document.pdf",
      },
    },
  );
}
