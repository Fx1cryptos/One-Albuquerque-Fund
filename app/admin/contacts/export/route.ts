import { staff } from "../../../../lib/auth";
import { query } from "../../../../lib/db";
export async function GET() {
  const u = await staff("directory"),
    rows = await query(
      "select name,email,phone,organization,kind,tags from contacts order by id",
    );
  await query(
    "insert into audit(actor,action,record) values($1,'export directory',$2)",
    [u, String(rows.length)],
  );
  const fields = ["name", "email", "phone", "organization", "kind", "tags"];
  return new Response(
    [
      fields.join(","),
      ...rows.map((r) =>
        fields
          .map(
            (k) =>
              '"' +
              String(r[k] || "")
                .replace(/^\s*[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      ),
    ].join("\r\n"),
    {
      headers: {
        "Content-Type": "text/csv",
        "Cache-Control": "private, no-store",
        "Content-Disposition": "attachment; filename=contacts.csv",
      },
    },
  );
}
