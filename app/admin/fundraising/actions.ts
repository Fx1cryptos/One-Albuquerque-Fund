"use server";
import { staff } from "../../../lib/auth";
import { query } from "../../../lib/db";
import { field } from "../../../lib/rules";
import { givingTuesday, donationAmount } from "../../../lib/giving";
import { revalidatePath } from "next/cache";
export async function annual(d: FormData) {
  const u = await staff("fundraising"),
    year = Number(field(d, "year", 4)),
    date = givingTuesday(year),
    goal = donationAmount(field(d, "goal", 10));
  await query(
    "with c as(insert into campaigns values($1,'GivingTuesday',$2,$3,$4,'Draft') returning slug) insert into audit(actor,action,record) select $5,'create annual campaign',slug from c",
    ["givingtuesday-" + year, "GivingTuesday " + year, date, goal, u],
  );
  revalidatePath("/admin/fundraising");
}
export async function transitionCampaign(d: FormData) {
  const u = await staff("fundraising"),
    slug = field(d, "slug", 64),
    state = field(d, "state", 16);
  if (!["Open", "Paused", "Closed", "Archived"].includes(state))
    throw Error("Invalid state");
  await query(
    "with c as(update campaigns set state=$2 where slug=$1 and state<>'Archived' and (state<>'Closed' or $2='Archived') returning slug) insert into audit(actor,action,record) select $3,'campaign '||$2,slug from c",
    [slug, state, u],
  );
  revalidatePath("/admin/fundraising");
  revalidatePath("/donate");
}

export async function campaignDetails(d: FormData) {
  const u = await staff("fundraising");
  await query(
    `with c as(update campaigns set title=$1,goal=$2 where slug=$3 and state<>'Archived' returning slug) insert into audit(actor,action,record) select $4,'set campaign name and goal',slug from c`,
    [
      field(d, "title", 140),
      donationAmount(field(d, "goal", 10)),
      field(d, "slug", 64),
      u,
    ],
  );
  revalidatePath("/admin/fundraising");
  revalidatePath("/donate");
}
