import { requireMember } from "../../../lib/member";
import { query } from "../../../lib/db";
import { unseal } from "../../../lib/providers";
import Link from "next/link";
import { enroll } from "./actions";
import { Verify } from "./form";
export default async function Security() {
  const m = await requireMember(),
    r = (
      await query(
        "select f.secret,f.confirmed from staff_roles r left join staff_mfa f using(subject) where r.subject=$1 and r.active",
        [m.id],
      )
    )[0];
  return (
    <section className="wrap inner">
      <h1>Account security.</h1>
      {!r ? (
        <p>This account has no staff role.</p>
      ) : !r.secret ? (
        <form action={enroll}>
          <button>Set up staff authenticator</button>
        </form>
      ) : (
        <>
          {!r.confirmed && (
            <p>
              Enter this setup key in your authenticator (time based, 6 digits,
              30 seconds): <code>{unseal(r.secret)}</code>
            </p>
          )}
          <Verify />
        </>
      )}
      <p>
        <Link href="/admin">Open staff workspace →</Link>
      </p>
    </section>
  );
}
