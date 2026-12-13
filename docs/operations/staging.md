<!-- coderabbit-ai-generated:v1 -->

# One ABQ staging runbook

## Architecture and governance

The authoritative Next.js branch handles Google OAuth → member sessions → staff MFA → permission-scoped server actions → one PostgreSQL model. The separate Vite module on main (9217a4a) describes this Hub as authoritative. Do not deploy one over the other or replicate CRM data. The server mediates all database and Storage access. No Supabase browser credentials, Auth migration, or second account store are needed. Realtime publication is intentionally absent pending private channel authorization.

Use a new empty Supabase staging project. Preserve an encrypted backup of the source and private objects; restore to an isolated project and reconcile IDs, ledger totals, consent and file hashes first. Apply db SQL in numeric order as the migration owner in a restricted staging database, without exposing its Data API during setup. On existing installations skip already applied migrations. In particular never reapply 002 after adding a second owner. Before access policies, provision hub_runtime as an unprivileged login with schema usage, no role inheritance, no BYPASSRLS, no object ownership. Set DATABASE_URL for that role using a certificate-verified connection. Confirm no preexisting permissive policies or browser role memberships. Test as anon, authenticated and runtime before allowing access. No hosted auto-migrations. Rollback via isolated restore and application rollback, never delete live records.

For Storage create private hub-private (PDF only, maximum 512000 bytes, no public policies). Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY together on server only. Database-backed files stay readable. Confirm private download denial, retention, malware scanning and orphan cleanup before hosting. The local backup script only covers database content.

Provision each approved owner using the two email and Google subject pairs in the environment template, in order: existing owner then directory owner. Verify both subjects independently before enabling. Each must sign in through Google, enroll an authenticator and store recovery codes offline. Remove bootstrap settings after enrollment. Keep the token encryption key in the hosting secret manager. For lost access without recovery codes, require two-person offline identity review, invalidate sessions and reset MFA via audited database maintenance. No password fallback on hosting. Payment references require independent review; provider ownership checks and activation remain separate gates. Alerts are in-app only.
