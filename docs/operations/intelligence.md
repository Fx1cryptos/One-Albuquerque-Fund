<!-- coderabbit-ai-generated:v1 -->

# Intelligence and operations release notes

The staff workspace now includes a service configuration inventory, grant and event deadlines, event budgets and dates, assignment of open inquiries, and staff review of payment references. Before launch, reconcile all test ledgers separately from live finance. No activation function exists for bank or payment destinations. Receipt downloads require the owner and a verified ledger entry.

## Staff AI

Run migrations 001, 002, 003, 004, 005 and 009 in order on an isolated staging project, once per migration. Generate row definitions with `node scripts/schema-types.mjs` against fresh local migrations. Use the same runtime role and private Storage policy described in staging.md. The shared server database role is trusted: RLS blocks direct browser access; individual owner and staff authorization occurs in Next.js. Before exposing any schema confirm no legacy permissive policies, grants or security-definer functions make data accessible. Staging must independently test hosted backup and object restore.

Set GEMINI_API_KEY and GEMINI_MODEL for Gemini. Set OLLAMA_URL and OLLAMA_MODEL for an approved server; ALLOW_PRIVATE_OLLAMA is for separately approved private processing, not consent to send sensitive records elsewhere. Staff can add versioned public text as an unapproved source, approve it, search it, choose one citation, and run and rate a supervised draft. Runs are logged; only the requesting staff account can view the saved question and answer. Each run is independent. Token counts are displayed only when returned; cost accounting and multi-turn memory are pending. Never input confidential information; basic input checks are not full redaction. Retire outdated sources; implement retention and additional review before using real records.

ONE_ABQ_AGENT_ENDPOINT is optional and must be an approved HTTPS Cloud Run adapter. Obtain the project, location, resource, runtime contract and invoker approval from the owner. Verify an attached Google service identity can request an ID token scoped to that service origin. The adapter expects POST JSON with prompt and an empty tools array, returning a text field. Confirm the deployed service independently disables actions. This is not evidence of a compatible Cloud Run deployment or an A2A/Vertex connection. Do not supply private key files to the repository. The test substitutes identity and transport locally.

## Staging gate

Use the Hub feature branch, not main, and a distinct protected staging hostname. Set environment variables only for that environment, never point previews at production data, and register exact OAuth callbacks. Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `node scripts/smoke.mjs` on Node 24. Test member and staff workflows and revocation, the provider test webhook, provider-authorized sandbox channels and hosted restore before approving any release. Live DNS and the independent .org site stay unchanged. Do not promote a preview automatically. No Vercel project or cloud identity was provisioned here.
