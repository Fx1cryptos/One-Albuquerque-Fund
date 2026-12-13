import { requireMember } from "../../../../../lib/member";
import { query } from "../../../../../lib/db";
import { cash } from "../../../../../lib/giving";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const m = await requireMember(),
    { id } = await params;
  if (!/^\d{1,18}$/.test(id)) return new Response(null, { status: 404 });
  const [p] = await query(
    `select l.id,l.cents,l.posted,c.title,v.cents refunded from gift_ledger l join gifts g on g.id=l.gift join campaigns c on c.slug=g.campaign left join gift_reversals v on v.payment=l.id where l.id=$1 and g.owner_id=$2`,
    [id, m.id],
  );
  if (!p) return new Response(null, { status: 404 });
  await query(
    "insert into audit(actor,action,record) values($1,'download test receipt',$2)",
    [m.id, id],
  );
  return new Response(
    `One Albuquerque Fund\nSandbox receipt #${id}\n${p.title}\n${new Date(p.posted).toISOString()}\nTest payment: ${cash(+p.cents)}\nReversed: ${cash(Number(p.refunded || 0))}\nNo funds transferred. Not a tax acknowledgment.`,
    {
      headers: {
        "Content-Type": "text/plain",
        "Cache-Control": "private,no-store",
        "Content-Disposition": `attachment; filename=receipt-${id}.txt`,
      },
    },
  );
}
