import { requireMember } from "../../../lib/member";
import { query } from "../../../lib/db";
import { uploadDoc } from "./actions";
export default async function Documents() {
  const m = await requireMember(),
    files = await query(
      "select id,created_at from documents where owner_id=$1 order by created_at desc",
      [m.id],
    );
  return (
    <section className="wrap inner">
      <h1>Private documents.</h1>
      <form className="form" action={uploadDoc}>
        <label>
          Upload a PDF (500 KB maximum)
          <input type="file" name="file" accept="application/pdf" required />
        </label>
        <button>Save privately</button>
      </form>
      {files.map((f) => (
        <p key={f.id}>
          <a href={"/account/documents/" + f.id}>
            Document {f.id} · Download · {new Date(f.created_at).toISOString()}
          </a>
        </p>
      ))}
    </section>
  );
}
