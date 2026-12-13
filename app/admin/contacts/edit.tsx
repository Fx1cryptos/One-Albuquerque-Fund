import { saveContact, permission } from "./actions";
export function Edit({ row: r }: { row?: Record<string, string> }) {
  return (
    <details className="panel">
      <summary>{r ? "Edit details and permissions" : "Add a contact"}</summary>
      <form className="form" action={saveContact}>
        <input type="hidden" name="id" value={r?.id || ""} />
        {[
          ["name", "Full name"],
          ["email", "Email"],
          ["phone", "US phone (+1 and ten digits)"],
          ["organization", "Organization"],
          ["kind", "Category / segment"],
          ["tags", "Tags"],
        ].map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type={key === "email" ? "email" : "text"}
              name={key}
              defaultValue={r?.[key] || ""}
              required={["name", "email", "kind"].includes(key)}
              readOnly={!!r && key === "email"}
            />
          </label>
        ))}
        <button>Save contact</button>
      </form>
      {r && (
        <form className="form" action={permission}>
          <input type="hidden" name="id" value={r.id} />
          <label>
            Channel
            <select name="channel">
              <option>Email</option>
              <option>SMS</option>
            </select>
          </label>
          <label>
            Evidence or opt-out source
            <input required name="source" maxLength={200} />
          </label>
          <button name="choice" value="block">
            Suppress channel
          </button>
          <button name="choice" value="allow">
            Record documented opt-in
          </button>
        </form>
      )}
    </details>
  );
}
