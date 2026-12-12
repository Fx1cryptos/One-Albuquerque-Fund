import { line, issue, payment } from "./actions";
import { staff } from "../../../../lib/auth";
import { query } from "../../../../lib/db";
import { notFound } from "next/navigation";
import { org } from "../../../../lib/org";
import Image from "next/image";
import { Print } from "./print";
export default async function Invoice({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await staff("finance");
  const { id } = await params;
  if (!/^\d{1,16}$/.test(id)) notFound();
  const r = (await query("select * from invoices where id=$1", [id]))[0];
  if (!r) notFound();
  const lines = [
    r,
    ...(await query(
      "select description,qty,unit from invoice_lines where invoice_id=$1 order by id",
      [id],
    )),
  ];
  const usd = (n: number) =>
    (n / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
  return (
    <section className="wrap inner">
      <article className="paper">
        <Image src="/logo.webp" width={120} height={82} alt={org.name} />
        <p className="eyebrow">
          {r.category.toUpperCase()} BILLING · {r.state.toUpperCase()}
        </p>
        <h1>Invoice.</h1>
        <p>INV-{String(id).padStart(6, "0")}</p>
        <hr />
        <div className="sectionhead">
          <div>
            <small>BILL TO</small>
            <h3>{r.customer}</h3>
          </div>
          <div>
            <small>DUE DATE</small>
            <p>{new Date(r.due).toISOString().slice(0, 10)}</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              {["Description", "Qty", "Unit price", "Total"].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((r, i) => (
              <tr key={i}>
                <td>{r.description}</td>
                <td>{r.qty}</td>
                <td>{usd(+r.unit)}</td>
                <td>{usd(+r.unit * +r.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>
          Total USD · {usd(lines.reduce((a, v) => a + +v.unit * +v.qty, 0))}
        </h3>
        <p>Payments recorded · {usd(+r.paid_cents)}</p>
        <p>
          Balance due · {usd(+r.unit * +r.qty + +r.extra_cents - +r.paid_cents)}
        </p>
        <p>Billing inquiries: {org.email}</p>
      </article>
      <Print />
      {["Approved", "Partially paid"].includes(r.state) && (
        <form className="form noprint" action={payment}>
          <h3>Record an existing payment</h3>
          <p>This records an allocation and does not charge the customer.</p>
          <input type="hidden" name="id" value={id} />
          <label>
            Amount (USD)
            <input
              type="number"
              name="amount"
              step=".01"
              min=".01"
              max={Math.min(
                999999.99,
                (+r.unit * +r.qty + +r.extra_cents - +r.paid_cents) / 100,
              )}
              required
            />
          </label>
          <label>
            Unique receipt reference
            <input name="reference" required maxLength={120} />
          </label>
          <button>Record verified payment</button>
        </form>
      )}
      {r.state === "Draft" && (
        <div className="noprint">
          <form className="form" action={line}>
            <h3>Add a line item</h3>
            <input type="hidden" name="id" value={id} />
            <label>
              Description
              <input name="description" required maxLength={500} />
            </label>
            <label>
              Quantity
              <input name="qty" type="number" min="1" max="9999" required />
            </label>
            <label>
              USD unit price
              <input
                type="number"
                name="price"
                min="0"
                max="999999.99"
                step=".01"
                required
              />
            </label>
            <button>Add line</button>
          </form>
          <form action={issue}>
            <input type="hidden" name="id" value={id} />
            <button>Approve and lock invoice</button>
          </form>
        </div>
      )}
    </section>
  );
}
