import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import {
  partner,
  verifyPartner,
  allocation,
  approveAllocation,
} from "./actions";
import { cash } from "../../../lib/giving";
export default async function Allocations() {
  await staff("finance");
  const partners = await query(
      "select * from beneficiary_partners order by id desc limit 100",
    ),
    proposals = await query(
      "select a.*,p.name from allocation_requests a join beneficiary_partners p on p.id=a.partner order by a.id desc limit 100",
    );
  return (
    <section className="wrap inner">
      <span className="eyebrow">RESTRICTED GIVING</span>
      <h1>Community allocations.</h1>
      <p>
        Document organizational beneficiaries privately. Do not record
        identifying details about children. Approval records a proposal; it does
        not disburse funds.
      </p>
      <form className="form" action={partner}>
        <label>
          Organization name
          <input name="name" required />
        </label>
        <label>
          Your private verification document ID
          <input name="doc" required />
        </label>
        <button>Submit partner evidence</button>
      </form>
      {partners.map((p) => (
        <article className="panel" key={p.id}>
          <h3>{p.name}</h3>
          <p>
            {p.checker ? "Verified" : "Pending verification"} ·{" "}
            <a href={"/admin/allocations/evidence/" + p.id}>
              Supporting document
            </a>
          </p>
          {!p.checker && (
            <form action={verifyPartner}>
              <input type="hidden" name="id" value={p.id} />
              <button>Verify partner</button>
            </form>
          )}
        </article>
      ))}
      <form className="form" action={allocation}>
        <h2>Prepare allocation</h2>
        <label>
          Verified organization
          <select name="partner" required>
            {partners
              .filter((p) => p.checker)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          Proposed USD amount
          <input type="number" step=".01" min="1" name="amount" required />
        </label>
        <label>
          Approved charitable purpose
          <textarea name="purpose" maxLength={500} required />
        </label>
        <button>Request approval</button>
      </form>
      {proposals.map((a) => (
        <article className="panel" key={a.id}>
          <h3>
            {a.name} · {cash(+a.cents)}
          </h3>
          <p>
            {a.purpose} · {a.checker ? "Approved proposal" : "Pending"}
          </p>
          {!a.checker && (
            <form action={approveAllocation}>
              <input type="hidden" name="id" value={a.id} />
              <button>Approve proposal</button>
            </form>
          )}
        </article>
      ))}
    </section>
  );
}
