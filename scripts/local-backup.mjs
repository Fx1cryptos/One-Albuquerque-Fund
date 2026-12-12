// Stop the local app before running. Archives contain private data; keep them outside the checkout.
import { PGlite } from "@electric-sql/pglite";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";
const [mode, dir, file] = process.argv.slice(2);
if (
  !dir ||
  !file ||
  !["backup", "restore"].includes(mode) ||
  process.env.DATABASE_URL
)
  throw Error(
    "Expected backup|restore LOCAL_DATA_DIR ARCHIVE, without DATABASE_URL.",
  );
if (path.resolve(file).startsWith(process.cwd() + path.sep))
  throw Error("Archive must be outside the checkout.");
if (mode === "backup") {
  if (!(await stat(path.join(dir, "PG_VERSION"))).isFile())
    throw Error("No local data found.");
  const db = new PGlite(dir);
  await db.waitReady;
  try {
    await writeFile(
      file,
      Buffer.from(await (await db.dumpDataDir()).arrayBuffer()),
      { flag: "wx", mode: 0o600 },
    );
  } finally {
    await db.close();
  }
} else {
  const data = new Blob([await readFile(file)]);
  await mkdir(dir, { mode: 0o700 });
  const db = new PGlite(dir, { loadDataDir: data });
  try {
    await db.query("select count(*) from audit");
  } finally {
    await db.close();
  }
}
