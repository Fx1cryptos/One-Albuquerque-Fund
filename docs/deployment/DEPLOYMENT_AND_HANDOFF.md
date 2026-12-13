# Deployment, Security & GitHub Handoff Guide

## 1. Current Workspace & Git Status
- This prototype was built inside an isolated AI Studio environment where `.git` remote history for `Fx1cryptos/One-Albuquerque-Fund` (`coderabbit/nonprofit-digital-hub/f2b04094`) is not mounted.
- Therefore, **no direct Git push, branch merge, Vercel preview deployment, DNS change, or production database migration was performed** from this environment.

## 2. Environment Variables (Secrets Management)
Copy `.env.example` into your local/staging secret manager (never commit `.env`):
- **AI Providers**: `GEMINI_API_KEY` (server-side only), `QWEN_ENDPOINT_URL`, `QWEN_API_KEY`, `QWEN_MODEL_NAME`
- **Digital Hub Integration**: `DIGITAL_HUB_API_URL`, `DIGITAL_HUB_SERVICE_TOKEN`, `DATABASE_URL` (staging/dev only)
- **Analytics & Maps**: `VITE_GA4_MEASUREMENT_ID=G-KTFKNGZCRJ`, `GA4_PROPERTY_ID`, `GA4_API_SECRET`, `VITE_GOOGLE_MAPS_API_KEY`
- **Workspace / Mailchimp / Stripe**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MAILCHIMP_API_KEY`, `STRIPE_SECRET_KEY` (sandbox), `STRIPE_WEBHOOK_SECRET`
- **Monitoring**: `SENTRY_DSN`

## 3. CodeRabbit & Feature Branch Integration Steps
1. Pull `coderabbit/nonprofit-digital-hub/f2b04094` locally and create `feature/ai-intelligence-field-companion-integration`.
2. Copy `packages/`, `services/`, `docs/`, `apps/field-companion/`, `tests/`, `server.ts`, and `public/assets/aistudio/` into the repository without overwriting `existing-hub/` or `onealbuquerquefund.org` assets.
3. Run:
   - `npm ci`
   - `npm run lint`
   - `npm test`
   - `npm run build`
4. Push `feature/ai-intelligence-field-companion-integration` and open a Pull Request for CodeRabbit review.

## 4. Production Deployment Approval Checklist
Production cutover requires explicit human sign-off on:
- Exact GitHub repository, feature branch, and verified commit SHA
- Confirmed Vercel project / Cloud Run target and staging-to-production environment parity
- Database migration dry-run & backup verification
- Verification that `onealbuquerquefund.org` DNS/hosting remains untouched and `onealbuquerquefund.com` DNS records are explicitly approved prior to any change
- Completed Semgrep, Trivy, Gitleaks, and OWASP ZAP checks against allowlisted staging URLs
