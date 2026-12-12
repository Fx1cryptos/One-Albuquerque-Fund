"use server";
import { query, limit } from "../lib/db";
import { staff, hash } from "../lib/auth";
import { field, invoiceLine, categories } from "../lib/rules";
import { sections, programs } from "../lib/org";
import {
  randomBytes,
  randomUUID,
  scrypt as derive,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
export async function inquire(_: string, data: FormData) {
  let args: string[];
  try {
    const email = field(data, "email", 254),
      topic = field(data, "topic", 80);
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !(Object.hasOwn(sections, topic) || programs.some(([s]) => s === topic))
    )
      return "Check your email and topic.";
    args = [
      randomUUID(),
      topic,
      field(data, "name", 100),
      email,
      field(data, "message", 2000),
    ];
  } catch {
    return "Please complete each field within its length limit.";
  }
  if (!(await limit("public-intake", 100)))
    return "Intake is busy. Please try later or contact the directory team.";
  await query(
    "insert into inquiries(id,topic,name,email,message) values($1,$2,$3,$4,$5)",
    args,
  );
  return "Saved. Your inquiry reference is " + args[0];
}
export async function login(_: string, d: FormData) {
  const user = process.env.STAFF_EMAIL,
    config = process.env.STAFF_PASSWORD_HASH;
  if (
    process.env.NODE_ENV === "production" &&
    process.env.LOCAL_PREVIEW !== "1"
  )
    return "Use verified Google sign-in with your staff authenticator.";
  if (!user || !config) return "Staff sign-in is not configured.";
  if (!(await limit("staff-login", 20)))
    return "Please try again in ten minutes.";
  const [salt, expected] = config.split(":");
  const password = String(d.get("password") ?? "");
  if (!/^[a-f0-9]{128}$/.test(expected ?? "") || password.length > 512)
    return "Sign-in failed.";
  const actual = (await promisify(derive)(password, salt, 64)) as Buffer;
  if (
    !timingSafeEqual(actual, Buffer.from(expected, "hex")) ||
    d.get("email") !== user
  )
    return "Sign-in failed.";
  const token = randomBytes(32).toString("hex");
  await query("insert into sessions values($1,now()+interval '4 hours',$2)", [
    hash(token),
    user,
  ]);
  (await cookies()).set("hub_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure:
      process.env.NODE_ENV === "production" &&
      process.env.LOCAL_PREVIEW !== "1",
    maxAge: 14400,
    path: "/",
  });
  redirect("/admin");
}
export async function logout() {
  const c = await cookies();
  await query("delete from sessions where token=$1", [
    hash(c.get("hub_session")?.value ?? ""),
  ]);
  await query("delete from member_sessions where token=$1", [
    hash(c.get("member_session")?.value ?? ""),
  ]);
  c.delete("member_session");
  c.delete("hub_session");
  redirect("/admin");
}
export async function resolveInquiry(d: FormData) {
  const user = await staff("directory");
  await query(
    "with changed as (update inquiries set status='Resolved' where id=$1 and status='New' returning id) insert into audit(actor,action,record) select $2,'resolve inquiry',id::text from changed",
    [field(d, "id", 36), user],
  );
  revalidatePath("/admin");
}
export async function newInvoice(d: FormData) {
  const user = await staff("finance"),
    category = field(d, "category", 50),
    due = field(d, "due", 10);
  if (!categories.some((x) => x === category) || !/^\d{4}-\d\d-\d\d$/.test(due))
    throw Error("Invalid invoice");
  const { qty, cents } = invoiceLine(
    field(d, "price", 10),
    field(d, "quantity", 4),
  );
  await query(
    "with added as (insert into invoices(customer,category,description,qty,unit,due) values($1,$2,$3,$4,$5,$6) returning id) insert into audit(actor,action,record) select $7,'draft invoice',id::text from added",
    [
      field(d, "customer", 160),
      category,
      field(d, "description", 500),
      qty,
      cents,
      due,
      user,
    ],
  );
  redirect("/admin?tab=finance");
}
