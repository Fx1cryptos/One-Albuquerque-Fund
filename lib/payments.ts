import "server-only";
import Stripe from "stripe";
import { org } from "./org";
export const sandboxReady = () =>
  /^sk_test_/.test(process.env.STRIPE_TEST_SECRET_KEY ?? "") &&
  !!process.env.STRIPE_TEST_WEBHOOK_SECRET;
export function stripe() {
  if (!sandboxReady()) throw Error("Sandbox not configured.");
  return new Stripe(process.env.STRIPE_TEST_SECRET_KEY!, {
    httpClient: Stripe.createFetchHttpClient(),
    timeout: 15000,
    maxNetworkRetries: 1,
  });
}
export interface CheckoutInput {
  id: string;
  title: string;
  cents: number;
  frequency: "once" | "week" | "month" | "year";
  email: string;
  start: number | null;
}
export interface GivingProvider {
  checkout(input: CheckoutInput): Promise<string>;
  cancel(subscription: string): Promise<void>;
}
export const sandbox: GivingProvider = {
  async checkout(g) {
    const recurring = g.frequency !== "once",
      client = stripe(),
      session = await client.checkout.sessions.create(
        {
          mode: recurring ? "subscription" : "payment",
          client_reference_id: g.id,
          customer_email: g.email,
          success_url: org.url + "/account/giving",
          cancel_url: org.url + "/donate",
          metadata: { gift: g.id },
          ...(recurring
            ? {
                subscription_data: {
                  metadata: { gift: g.id },
                  ...(g.start ? { trial_end: g.start } : {}),
                },
              }
            : {}),
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: "usd",
                unit_amount: g.cents,
                product_data: { name: g.title },
                ...(g.frequency !== "once"
                  ? { recurring: { interval: g.frequency } }
                  : {}),
              },
            },
          ],
        },
        { idempotencyKey: g.id },
      );
    if (session.livemode || !session.url) throw Error("Invalid test checkout");
    return session.url;
  },
  async cancel(sub) {
    await stripe().subscriptions.cancel(sub);
  },
};
