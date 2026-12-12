import { parse } from "csv-parse/sync";
export function previewCsv(
  csv: string,
  emailColumn: string,
  nameColumn: string,
) {
  const rows = parse(csv, {
    bom: true,
    trim: true,
    skip_empty_lines: true,
    max_record_size: 4096,
  }) as string[][];
  if (!rows.length || rows.length > 5001)
    throw Error("Expected a header and up to 5,000 rows.");
  const [header, ...lines] = rows;
  const e = header.indexOf(emailColumn),
    n = header.indexOf(nameColumn);
  if (e < 0 || n < 0 || e === n || new Set(header).size !== header.length)
    throw Error("Check column names.");
  const seen = new Set<string>(),
    records: { email: string; name: string }[] = [];
  let duplicates = 0;
  lines.forEach((line, i) => {
    const email = line[e].toLowerCase(),
      name = line[n];
    if (
      email.length > 254 ||
      !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !name ||
      name.length > 150
    )
      throw Error("Invalid name or email at row " + (i + 2));
    if (seen.has(email)) {
      duplicates++;
      return;
    }
    seen.add(email);
    records.push({ email, name });
  });
  if (!records.length) throw Error("No contacts found.");
  return { records, duplicates };
}
