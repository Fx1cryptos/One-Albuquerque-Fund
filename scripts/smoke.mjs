// Run after building. Creates an isolated database and random, disposable credentials.
import { code as totpCode } from "../lib/totp.ts";
import Stripe from "stripe";
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { spawn, execFileSync } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { once } from "node:events";
import net from "node:net";
import http from "node:http";
let calls = 0;
const model = http.createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  if (req.url !== "/api/chat" || !raw.includes("Local approved source")) {
    res.writeHead(400);
    res.end();
    return;
  }
  calls++;
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ message: { content: "Synthetic draft output" } }));
});
model.listen(0, "127.0.0.1");
await once(model, "listening");
const tmp = await mkdtemp(path.join(tmpdir(), "fund-smoke-")),
  pass = randomBytes(30).toString("hex"),
  salt = randomBytes(16).toString("hex"),
  email = "staff@example.invalid";
const key = "sk_test_" + randomBytes(24).toString("hex"),
  webhook = randomBytes(32).toString("hex"),
  client = new Stripe(key),
  data = path.join(tmp, "pg"),
  gift = randomUUID(),
  doc = randomUUID(),
  cookiesByRole = {};
const seed = new PGlite(data);
for (const f of [
  "001-foundation.sql",
  "002-operations.sql",
  "003-governance.sql",
  "004-campaigns.sql",
  "005-intelligence.sql",
  "009-access.sql",
])
  await seed.exec(await readFile("db/" + f, "utf8"));
for (const [id, role] of [
  ["checker", "EXECUTIVE_DIRECTOR"],
  ["reader", "READ_ONLY_AUDITOR"],
  ["owner", "SUPER_ADMIN"],
  ["donor", null],
]) {
  const token = randomBytes(30).toString("hex");
  cookiesByRole[id] = "member_session=" + token;
  await seed.query("insert into members(id,email,name) values($1,$2,$1)", [
    id,
    id + "@example.invalid",
  ]);
  if (role)
    await seed.query(
      "insert into staff_roles values($1,$2,true,case when $2='SUPER_ADMIN' then 1 end)",
      [id, role],
    );
  await seed.query(
    "insert into member_sessions values($1,$2,now()+interval '1 hour',true)",
    [createHash("sha256").update(token).digest("hex"), id],
  );
}
await seed.query(
  "insert into documents(id,owner_id,payload) values($1,'donor',$2)",
  [doc, Buffer.from("%PDF-test")],
);
await seed.query(
  "insert into gifts(id,owner_id,campaign,cents,frequency,anonymous,marketing) values($1,'donor','community-support',5000,'once',true,true)",
  [gift],
);
await seed.query("update member_sessions set mfa=false where owner='owner'");
await seed.close();
let reachedEnd = false;
const socket = net.createServer();
socket.listen(0, "127.0.0.1");
await once(socket, "listening");
const port = socket.address().port;
await new Promise((r) => socket.close(r));
const base = "http://127.0.0.1:" + port,
  sv = spawn(
    process.execPath,
    [
      "--require",
      path.resolve("tests/fixtures/stripe-transport.cjs"),
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    {
      stdio: "ignore",
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        NODE_ENV: "production",
        DATABASE_URL: "",
        OLLAMA_URL: "http://127.0.0.1:" + model.address().port,
        OLLAMA_MODEL: "synthetic",
        LOCAL_PREVIEW: "1",
        TOKEN_ENCRYPTION_KEY: randomBytes(32).toString("hex"),
        STRIPE_TEST_SECRET_KEY: key,
        STRIPE_TEST_WEBHOOK_SECRET: webhook,
        HUB_LOCAL_DATA_DIR: data,
        STAFF_EMAIL: email,
        STAFF_PASSWORD_HASH:
          salt + ":" + scryptSync(pass, salt, 64).toString("hex"),
      },
    },
  );
let cookie = "";
async function get(url, priv = true) {
  const r = await fetch(base + url, {
    headers: priv ? { cookie } : {},
    redirect: "manual",
  });
  return [r, await r.text()];
}
const forms = (html) => html.match(/<form\b[^>]*>[\s\S]*?<\/form>/g) ?? [];
async function post(url, label, data, priv = true) {
  const [, html] = await get(url, priv),
    form = forms(html).find((f) => f.includes(label));
  assert.ok(form, "Missing form: " + label);
  const d = new FormData();
  for (const [tag] of form.matchAll(/<input[^>]+>/g)) {
    const key = tag.match(/name="([^"]+)"/)?.[1];
    if (key && (key.startsWith("$ACTION") || tag.includes('type="hidden"')))
      d.set(
        key,
        (tag.match(/value="([^"]*)"/)?.[1] ?? "")
          .replaceAll("&quot;", '"')
          .replaceAll("&amp;", "&"),
      );
  }
  for (const [k, v] of Object.entries(data)) d.set(k, v);
  const r = await fetch(base + url, {
    method: "POST",
    headers: { origin: base, ...(priv ? { cookie } : {}) },
    body: d,
    redirect: "manual",
  });
  const result = await r.text();
  assert.ok(r.status < 400, "Failed POST " + label + ": " + r.status);
  return [r, result];
}
try {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await get("/"))[0].ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.match((await get("/"))[1], /One city/);
  assert.equal((await get("/unknown-public-route"))[0].status, 404);
  assert.equal((await get("/admin/invoices/1", false))[0].status, 307);
  const [, saved] = await post(
    "/contact",
    "Submit inquiry",
    {
      name: "Synthetic person",
      email: "local@example.invalid",
      message: "Synthetic request",
      topic: "contact",
    },
    false,
  );
  assert.match(saved, /Your inquiry reference/);
  const [session] = await post("/admin", "Staff email", {
    email,
    password: pass,
  });
  cookie =
    session.headers
      .getSetCookie()
      .find((c) => c.startsWith("hub_session="))
      ?.split(";")[0] ?? "";
  assert.ok(cookie, "Sign-in cookie missing");
  assert.match((await get("/admin?tab=directory"))[1], /Synthetic request/);
  await post("/admin?tab=directory", "Mark resolved", {});
  assert.match((await get("/admin?tab=directory"))[1], /Resolved/);
  await post("/admin?tab=finance", "Save draft", {
    customer: "Test customer",
    category: "Corporate",
    description: "Item A",
    price: "12.50",
    quantity: "2",
    due: "2028-01-01",
  });
  const inv = "/admin/invoices/1";
  await post(inv, "Add line", {
    description: "Item B",
    qty: "3",
    price: "1.01",
  });
  const localCookie = cookie;
  await post(inv, "Approve and lock", {}).catch(() => {});
  assert.match((await get(inv))[1], /Approve and lock/);
  cookie = cookiesByRole.checker;
  await post(inv, "Approve and lock", {});
  cookie = localCookie;
  await post(inv, "Record verified payment", {
    amount: "3.03",
    reference: "sample-receipt",
  });
  const bill = (await get(inv))[1];
  assert.match(bill, /Partially paid/i);
  assert.match(bill, /\$25.00/);
  assert.ok(!forms(bill).some((f) => f.includes("Add line")));
  const edit = "/admin/editor";
  await post(edit, "Save draft", {
    slug: "local-news",
    title: "Foundation update",
    body: "Synthetic release check",
    seo: "Test description",
    publishAt: "2020-01-01T00:00",
  });
  assert.equal((await get("/news/local-news"))[0].status, 404);
  await post(edit, "Approve revision", { state: "Approved" });
  await post(edit, "Publish on scheduled date", { state: "Published" });
  assert.match(
    (await get("/news/local-news", false))[1],
    /Synthetic release check/,
  );
  await post(edit, "Archive and unpublish", { state: "Archived" });
  assert.equal((await get("/news/local-news", false))[0].status, 404);

  const ops = "/admin/operations",
    agents = "/admin/agents";
  await post(ops, "Save draft source", {
    title: "Local approved source",
    body: "Local source material",
  });
  await post(ops, "Approve for public AI use", { state: "Approved" });
  await post(agents, "Create paused agent", {
    name: "Test editor",
    provider: "ollama",
    task: "Caption",
  });
  await post(agents, "Enable", { enabled: "true" });
  const [, output] = await post(agents, "Run supervised draft", {
    source: "1",
  });
  assert.match(output, /Synthetic draft output/);
  assert.equal(calls, 1);
  await post(agents, "Useful", { rating: "Useful" });
  assert.match((await get(agents))[1], /Synthetic draft output/);
  cookie = cookiesByRole.checker;
  assert.ok(!(await get(agents))[1].includes("Synthetic draft output"));
  cookie = localCookie;
  assert.equal((await get("/admin/opportunities"))[0].status, 200);
  assert.equal((await get("/admin?tab=integrations"))[0].status, 200);
  await post(agents, "Pause", { enabled: "false" });
  assert.ok(
    !forms((await get(agents))[1]).some((f) =>
      f.includes("Run supervised draft"),
    ),
  );
  const crm = "/admin/contacts";
  const [preview] = await post(crm, "Validate and preview", {
    file: new File(
      [
        "email,name\ncontact@example.invalid,Person\nCONTACT@example.invalid,Other",
      ],
      "example.csv",
      { type: "text/csv" },
    ),
    emailColumn: "email",
    nameColumn: "name",
  });
  const loc = preview.headers.get("location");
  assert.ok(loc?.includes("preview="));
  await post(loc, "Confirm import", {});
  assert.match((await get(crm))[1], /contact@example.invalid/);
  assert.match((await get(crm))[1], /Unknown/);
  await post(crm, "Save contact", {
    name: "Consent fixture",
    email: "allowed@example.invalid",
    kind: "Neighbor",
    phone: "+15055550123",
  });
  await post(crm, "Record documented opt-in", {
    channel: "SMS",
    choice: "allow",
    source: "Test form",
  });
  assert.match((await get(crm))[1], /Eligible: (?:<!-- -->)?SMS/);
  assert.match((await get("/admin/automation"))[1], /This Tuesday, Be Part/);
  cookie = cookiesByRole.reader;
  assert.equal((await get("/admin?tab=finance"))[0].status, 307);
  assert.equal((await get("/admin/team"))[0].status, 307);
  assert.equal((await get("/account/documents/" + doc))[0].status, 404);
  cookie = cookiesByRole.owner;
  assert.equal((await get("/admin/team"))[0].status, 307);
  await post("/account/security", "Set up staff authenticator", {});
  const enrollment = (await get("/account/security"))[1].match(
    /<code>([A-Z2-7]{32})<\/code>/,
  );
  assert.ok(enrollment, "TOTP setup key missing");
  const [, verified] = await post(
    "/account/security",
    "Authenticator or recovery code",
    { code: totpCode(enrollment[1], Math.floor(Date.now() / 30000)) },
  );
  assert.ok(
    verified.includes("one-time recovery code privately"),
    "Second factor was not verified.",
  );

  assert.equal((await get("/admin/team"))[0].status, 200);
  await post("/admin/team", "Request destination review", {
    kind: "Stripe test",
    target: "general",
    ref: "acct_synthetic",
  });
  assert.match((await get("/admin/team"))[1], /acct_synthetic/);
  assert.ok(
    !forms((await get("/admin/team"))[1]).some((f) =>
      f.includes("Approve request"),
    ),
  );
  await post("/admin/team", "Request access change", {
    email: "donor@example.invalid",
    role: "VOLUNTEER_MANAGER",
  });
  assert.match((await get("/admin/team"))[1], /donor@example.invalid/);
  cookie = cookiesByRole.donor;
  await post("/account", "Save preferences", {
    name: "Fixture",
    campaign: "housing",
    frequency: "month",
  });
  assert.match((await get("/account"))[1], /Give to your saved program/);
  assert.ok(!(await get("/account"))[1].includes("Staff verification"));
  assert.equal((await get("/account/documents/" + doc))[0].status, 200);
  assert.equal((await get("/admin/fundraising"))[0].status, 307);
  const [created] = await post(
    "/donate/community-support",
    "Continue to test checkout",
    {
      amount: "12.50",
      frequency: "week",
      campaign: "community-support",
      tuesday: "on",
    },
  );
  const giftUrl = created.headers.get("location");
  assert.ok(
    giftUrl?.startsWith("https://checkout.example.invalid/"),
    "Test Checkout did not redirect to fixture",
  );
  const recurringGift = giftUrl.split("/").pop();
  const event = {
    id: "evt_synthetic",
    type: "checkout.session.completed",
    livemode: false,
    data: {
      object: {
        mode: "payment",
        payment_status: "paid",
        currency: "usd",
        amount_total: 5000,
        payment_intent: "pi_synthetic",
        metadata: { gift },
      },
    },
  };
  async function deliver(obj, valid = true) {
    const payload = JSON.stringify(obj),
      sig = client.webhooks.generateTestHeaderString({
        payload,
        secret: valid ? webhook : "invalid",
      });
    return (
      await fetch(base + "/api/giving/webhook", {
        method: "POST",
        body: payload,
        headers: { "stripe-signature": sig },
      })
    ).status;
  }
  assert.equal(await deliver(event, false), 400);
  assert.equal(await deliver({ ...event, livemode: true }), 400);
  assert.equal(await deliver(event), 204);
  assert.equal(await deliver(event), 204);
  assert.equal(await deliver({ ...event, id: "evt_duplicate" }), 204);
  const invoice = {
    id: "evt_month",
    type: "invoice.paid",
    livemode: false,
    data: {
      object: {
        id: "in_week",
        currency: "usd",
        amount_paid: 1250,
        status: "paid",
        parent: {
          subscription_details: {
            subscription: "sub_test",
            metadata: { gift: recurringGift },
          },
        },
      },
    },
  };
  assert.equal(await deliver(invoice), 204);
  assert.equal(await deliver(invoice), 204);
  assert.equal(
    await deliver({
      ...invoice,
      id: "evt_wrong_amount",
      data: {
        object: { ...invoice.data.object, id: "in_wrong", amount_paid: 500 },
      },
    }),
    204,
  );
  assert.match((await get("/account/giving"))[1], /Test receipt/);
  assert.equal((await get("/account/giving/receipt/1"))[0].status, 200);
  await post("/account/giving", "Unsubscribe from fundraising", {});
  cookie = cookiesByRole.reader;
  assert.equal((await get("/account/giving/receipt/1"))[0].status, 404);
  assert.ok(!(await get("/account/giving"))[1].includes("pi_synthetic"));
  cookie = localCookie;
  await post("/admin/fundraising", "Prepare refund request", {
    receipt: "1",
    reason: "Sandbox correction",
  });
  await post("/admin/fundraising", "Authorize test refund", {}).catch(() => {});
  assert.match((await get("/admin/fundraising"))[1], /Requested/);
  await post("/admin", "Sign out", {});
  assert.equal((await get(inv))[0].status, 307);
  reachedEnd = true;
  console.log(
    "Passed: inquiry, staff access, resolution, multi-line invoice, partial allocation, approval, publication, archive and session revocation.",
  );
} finally {
  const ended = once(sv, "exit");
  model.close();
  sv.kill();
  await ended;
  if (reachedEnd) {
    const archive = path.join(tmp, "backup.tar"),
      restore = path.join(tmp, "restored");
    execFileSync(process.execPath, [
      "scripts/local-backup.mjs",
      "backup",
      data,
      archive,
    ]);
    execFileSync(process.execPath, [
      "scripts/local-backup.mjs",
      "restore",
      restore,
      archive,
    ]);
    const db = new PGlite(restore);
    assert.equal(
      (await db.query("select count(*)::int n from gift_ledger")).rows[0].n,
      2,
    );
    assert.equal(
      (await db.query("select marketing from gifts where id=$1", [gift]))
        .rows[0].marketing,
      false,
    );
    await assert.rejects(db.query("delete from audit"));
    await assert.rejects(db.query("update gift_ledger set cents=1"));
    assert.equal(
      (await db.query("select count(*)::int n from documents")).rows[0].n,
      1,
    );
    await db.close();
    console.log(
      "Passed: signed webhook, replay safety, net ledger integrity, consent withdrawal, staff scopes, independent invoice approval, refund self-approval denial, private documents, backup/restore.",
    );
  }
  await rm(tmp, { force: true, recursive: true });
}
