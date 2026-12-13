import { googleReady } from "../../lib/providers";
import { sandboxReady } from "../../lib/payments";
export function Services() {
  const env = process.env;
  const services: [string, unknown][] = [
    ["PostgreSQL hosting", env.DATABASE_URL],
    ["Supabase Storage", env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY],
    ["Gmail OAuth", googleReady()],
    [
      "Mailchimp audience",
      env.MAILCHIMP_API_KEY && env.MAILCHIMP_DC && env.MAILCHIMP_AUDIENCE_ID,
    ],
    ["Gemini", env.GEMINI_API_KEY && env.GEMINI_MODEL],
    ["One ABQ Agent", env.ONE_ABQ_AGENT_ENDPOINT],
    ["Ollama", env.OLLAMA_MODEL && env.OLLAMA_URL],
    ["Stripe sandbox and webhook", sandboxReady()],
    [
      "Inbound SMS",
      env.TWILIO_AUTH_TOKEN && env.SMS_CALLBACK_URL && env.SMS_VERIFIED_NUMBER,
    ],
    [
      "Analytics debug",
      env.GA4_API_SECRET &&
        env.GA4_MEASUREMENT_ID &&
        env.GA4_TEST_ENABLED === "1",
    ],
    ["Preparation worker", env.AUTOMATION_SECRET],
    ["Transactional email", false],
    ["Social publishing", false],
    ["Search Console", false],
  ];
  return (
    <div className="cards">
      {services.map(([name, ready]) => (
        <article className="card" key={name}>
          <strong>{name}</strong>
          <p>
            {ready ? "Configured · verification pending" : "Not configured"}
          </p>
        </article>
      ))}
    </div>
  );
}
