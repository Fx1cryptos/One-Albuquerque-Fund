"use client";
import { useActionState } from "react";
import { upload } from "./actions";
export function Upload() {
  const [msg, a, p] = useActionState(upload, "");
  return (
    <form action={a} className="form">
      <h3>Preview a CSV import</h3>
      <p>
        Up to 5,000 contacts, 700 KB. Existing records are preserved. Marketing
        consent remains unknown.
      </p>
      <label>
        CSV file
        <input type="file" required accept=".csv" name="file" />
      </label>
      <label>
        Email column name
        <input name="emailColumn" defaultValue="email" required />
      </label>
      <label>
        Name column name
        <input name="nameColumn" defaultValue="name" required />
      </label>
      <button disabled={p}>Validate and preview</button>
      <p role="status">{msg}</p>
    </form>
  );
}
