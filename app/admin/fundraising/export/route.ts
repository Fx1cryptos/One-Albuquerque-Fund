import { staff } from "../../../../lib/auth";
import { query } from "../../../../lib/db";
export async function GET() {
  const u = await staff("fundraising");
  const rows = await query(
    "select l.id,g.campaign,l.cents,coalesce(v.cents,0) refunded,g.frequency,l.posted from gift_ledger l join gifts g on g.id=l.gift left join gift_reversals v on v.payment=l.id order by l.id",
  );
  await query(
    "insert into audit(actor,action,record) values($1,'export sandbox ledger','gift_ledger')",
    [u],
  );
  return new Response(
    [
      "Receipt,Campaign,USD cents,Refund cents,Frequency,UTC date",
      ...rows.map((r) =>
        [
          r.id,
          r.campaign,
          r.cents,
          r.refunded,
          r.frequency,
          new Date(r.posted).toISOString(),
        ].join(","),
      ),
    ].join("\r\n"),
    {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": "attachment; filename=sandbox-donations.csv",
        "Cache-Control": "no-store",
      },
    },
  );
}
