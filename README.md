# One Albuquerque Digital Hub

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:cbe89e1cce90595cb4ca44a7e95d87af919ccc8e9764d5cc7d5b12a7031773a4 -->

A full-stack web platform and installable Progressive Web App (PWA) for the One Albuquerque Fund. The intended platform brings public information, grantmaking, fundraising, events, donor and partner relationships, volunteers, communications, reporting, and governed AI assistance into one secure system.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:16a66f7d4e32944a8306a5237c18e902f3f3227a8d946b0712dde65d742fa72f -->

**Current implementation:** See the [expansion report](docs/operations/expansion.md) for security, fundraising, configuration and production gates, and the [legacy content inventory](docs/operations/content-inventory.md) before migrating any public material. The [original engineering handoff](docs/architecture/handoff.md) records the first stage. Run `npm ci` and `npm run dev` locally. The platform vision below describes the full target scope.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

> **Project status:** Initial repository / foundation stage. This README documents the intended product and proposed architecture. It does not claim that the listed modules, integrations, payment processing, or production controls have already been implemented.

- **Repository:** https://github.com/Fx1cryptos/One-Albuquerque-Fund
- **Public website:** https://onealbuquerquefund.org/

## Contents

- [Vision](#vision)
- [Product experiences](#product-experiences)
- [Platform modules](#platform-modules)
- [Mind–Heart–Brain AI](#mindheartbrain-ai)
- [Proposed technology stack](#proposed-technology-stack)
- [Architecture](#architecture)
- [Target repository structure](#target-repository-structure)
- [Getting started](#getting-started)
- [Environment and secrets](#environment-and-secrets)
- [Security and privacy](#security-and-privacy)
- [Financial integrity](#financial-integrity)
- [AI governance](#ai-governance)
- [Development workflow](#development-workflow)
- [Testing and quality gates](#testing-and-quality-gates)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contribution and change control](#contribution-and-change-control)
- [References](#references)

## Vision

The One Albuquerque Fund describes its purpose as connecting community, businesses, and nonprofit organizations to support Albuquerque. Its public-facing priorities have included youth opportunity, housing and homelessness, minority business support, workforce development, public safety, and access to healthcare. Current priorities, programs, approved language, and public facts must be confirmed with authorized Fund representatives before publication.

The **One Albuquerque Digital Hub** is intended to be a full nonprofit operating platform—not simply a website redesign. It will provide three connected experiences:

1. A premium public website and installable PWA.
2. Secure account portals for donors, grant applicants, grantees, sponsors, partners, volunteers, and event attendees.
3. A role-protected administrative workspace for authorized Fund staff.

The platform must preserve the Fund's identity and governance. It must not imply that the Fund and the City of Albuquerque are the same legal or operational entity. City-related programs, marks, data, and integrations require appropriate authorization.

## Product experiences

### Public website and PWA

- Responsive, mobile-first public website with accessible navigation.
- Installable PWA with manifest, icons, and carefully scoped offline behavior.
- Mission, vision, values, leadership, board, initiatives, grant opportunities, impact, news, events, partners, volunteer opportunities, FAQs, and contact information.
- Public donation and event journeys, enabled only after payment and operational integrations are approved.
- Search metadata, social-sharing metadata, sitemap, and robots configuration.
- Content management for authorized staff: drafts, previews, scheduling, publishing, archiving, media, and revision history.

### Secure account portals

- **Donors:** profiles, communication preferences, receipts, giving history, and recurring-gift information.
- **Applicants and grantees:** applications, secure supporting documents, status, requests for information, award documents, milestones, and outcome reports.
- **Sponsors and partners:** opportunities, proposals, sponsorship benefits, agreements, payments, and relationship history.
- **Volunteers:** opportunities, applications, skills, availability, schedules, attendance, and service records.
- **Event attendees:** registrations, tickets, guest details, and event updates.

### Administrative workspace

A secure dashboard for authorized staff with overview and alerts; grants; donations and finance; donors and CRM; events and ticketing; sponsors and partners; volunteers; CMS and media; email campaigns; social media planning; AI knowledge and assistance; automation; analytics; reports; security; permissions; and audit logs.

Administrative access must use least privilege and server-side authorization. Hiding a button or page is not an authorization control.

## Platform modules

### Grants management

- Configurable grant programs, funding cycles, eligibility rules, forms, and deadlines.
- Save-and-resume applications, secure uploads, reference numbers, and applicant status tracking.
- Reviewer assignment, scoring rubrics, conflict-of-interest declarations, internal notes, and requests for additional information.
- Human-controlled approval and decline decisions.
- Award letters, agreements, disbursement records, milestones, and outcome reporting.
- Configurable lifecycle, for example: Draft → Submitted → Eligibility Review → Under Review → Additional Information Requested → Approved / Declined → Awarded → Active → Completed.

AI may assist with extraction, organization, and summaries. AI must never make grant decisions.

### Donations and financial operations

- One-time and recurring giving, custom amounts, approved designations, anonymous public recognition, and corporate contributions.
- Donor receipts and acknowledgment workflows, donation history, refunds, failed-payment recovery, and reconciliation.
- Payment-provider abstraction so the application is not tightly coupled to one processor.
- Verified server-side payment webhooks; a browser redirect or success screen is never proof of payment.
- Separate donation, payment, refund, and accounting/ledger records.
- Immutable financial journal entries with controlled, auditable reversal transactions.
- Never store raw card numbers or CVV.

Stripe is only a candidate integration. Supported country, nonprofit eligibility, banking, fees, and account approval must be verified before selection. No live payment integration is assumed to exist.

### Events and Mayor's Ball

- Reusable event management for current and future events.
- Ticket types, individual and group registration, VIP options, sponsorship packages, tables/seating, guest lists, QR tickets, and check-in.
- Attendee confirmations, reminders, refunds, attendance reporting, and event reconciliation.
- Event configuration must be data-driven rather than hard-coded to one year's event.

### CRM and bulk contact management

- Contact profiles and relationship history for donors, applicants, grantees, sponsors, volunteers, partners, and subscribers.
- CSV and spreadsheet import, bulk creation and updates, field mapping, validation, duplicate detection, and controlled merging.
- Lists, tags, filters, saved segments, and smart audiences.
- Import history, source/provenance, consent evidence, communication preferences, suppression lists, and unsubscribe records.
- Sensitive contact and donor information must be permission-controlled and audited.

### Email marketing and communications

- Mailchimp-like campaign management with templates, visual email composition, personalization, audiences, and segmentation.
- Drafting, test sends, scheduling, approval workflows, and automated sequences.
- Separate transactional messages (receipts, application updates, ticket confirmations) from marketing campaigns.
- Delivery, bounce, open, click, unsubscribe, and campaign reporting where supported by the provider.
- Suppression and unsubscribe handling, SPF/DKIM/DMARC sender authentication, bounce processing, and deliverability monitoring.
- Bulk marketing campaigns require authorized human approval and applicable consent/legal checks.

### Sponsors, partners, and volunteers

- Sponsor opportunities, proposals, packages, benefits, agreements, logo/document uploads, payment records, and relationship history.
- Volunteer registration, opportunity listings, skills, availability, scheduling, attendance, hours, and certificates.
- Additional safeguards and appropriate guardian consent for workflows involving minors.

### Social media

- Staff-managed official profile links and a content calendar.
- AI-assisted captions and content drafts with human review.
- Scheduling and publishing only through authorized official platform APIs and connected accounts.
- No scraping of social platforms or bypassing platform access controls.
- Publishing and account actions must be permission-checked and logged.

### Impact, analytics, and reporting

- Fundraising, grant, event, sponsor, volunteer, and operational reporting.
- Public impact reporting based on verified, approved source records.
- Internal reports with role- and record-level access controls.
- No invented, hard-coded, or unsupported impact figures. Metrics must trace to approved source records or reporting datasets.

### Automation

Potential workflows include verified donation receipts, application acknowledgments, reviewer routing, event ticket issuance, grant deadline reminders, sponsor onboarding, inquiry routing, and scheduled report drafts.

Automations must provide idempotency, retry limits, failure alerts, execution logs, safe pause controls, and auditability. Sensitive actions require human approval.

## Mind–Heart–Brain AI

The embedded AI architecture has three cooperating responsibilities.

### MIND — Organizational knowledge and memory

- Ingest approved policies, procedures, grant guidelines, reports, meeting records, and organizational documents.
- Classify information by sensitivity and intended audience.
- Maintain document versions, source provenance, review dates, ownership, and retirement status.
- Support authorized staff corrections, feedback, evaluations, and knowledge review.
- Use retrieval-augmented generation (RAG) so answers are grounded in approved organizational sources.

### HEART — Identity, authorization, and governance

- Enforce authentication, role-based and resource-level permissions, consent, and data boundaries.
- Apply approval gates to sensitive actions.
- Record who or what initiated an action, the authorization used, the outcome, and relevant evidence.
- Prevent public AI from accessing private donor, applicant, staff, or financial records.
- Provide visible controls for AI capabilities and administrative access.

### BRAIN — Reasoning and intelligence

- Retrieve relevant authorized knowledge and explain answers with source references.
- Assist with summaries, document extraction, pattern identification, draft communications, and operational analysis.
- Improve from approved organizational knowledge and evaluated feedback.
- Operate through a provider-independent AI gateway where practical.

**AI governance:** Organizational learning means controlled knowledge ingestion, retrieval, evaluation, and feedback—not unrestricted self-modification or automatic model-weight training. AI cannot independently approve or decline grants, move money, change permissions, publish public content, launch bulk campaigns, or alter sensitive records. Those actions require explicit authorization and appropriate human approval.

Public-facing and internal AI must have separate retrieval scopes, credentials, policies, and access controls.

## Proposed technology stack

These are recommended choices for the initial architecture, not services already configured.

| Layer | Proposed technology | Responsibility |
|---|---|---|
| Application | Next.js App Router + React | Public site, portals, admin UI, server routes |
| Language | TypeScript | Shared types and safer application code |
| Styling | Tailwind CSS + accessible component system | Responsive interface |
| PWA | Web App Manifest + service worker | Installability and safe offline support |
| Database | Managed PostgreSQL | Relational system of record |
| Database access | Prisma or Drizzle (select one after schema review) | Migrations and typed database access |
| Authentication | Supabase Auth or another approved provider | Authentication and sessions |
| Authorization | Server-side RBAC and resource policies | Least-privilege access |
| File storage | Private Supabase Storage or S3-compatible storage | Confidential documents |
| AI | Provider-independent AI gateway | Public and internal AI |
| Retrieval | PostgreSQL with pgvector, subject to validation | Permission-filtered knowledge retrieval |
| Workflows | Durable background job/workflow service | Notifications and automation |
| Payments | Approved provider behind an adapter | Donations, tickets, sponsorship payments |
| Email | Verified transactional and marketing provider(s) | Receipts, notifications, campaigns |
| Hosting | Vercel or another approved host | Preview and production deployment |
| Monitoring | Structured logs and error monitoring | Reliability and incident response |
| Source control | GitHub | Repository, branches, reviews, history |

Start as a **modular monolith** with clear module boundaries. Do not introduce microservices until measured scale or operational needs justify them.

## Architecture

~~~text
Residents / Donors / Applicants / Partners / Volunteers / Staff
                              |
                       Web PWA (Next.js)
                              |
                 Authentication + Authorization
                              |
                     Application API Layer
                              |
      +-----------------------+-----------------------+
      |                       |                       |
  Core modules            AI Gateway             Workflow Engine
      |                       |                       |
  Grants                  MIND knowledge          Notifications
  Donations               HEART governance        Reminders
  Finance                 BRAIN reasoning         Scheduled jobs
  Events                  Public / Internal       Retry + audit
  CRM + Contacts
  Sponsors
  Volunteers
  CMS + Communications
  Reporting
      |                       |                       |
      +-----------------------+-----------------------+
                              |
                    PostgreSQL + Private Storage
                              |
              Approved external providers / APIs
~~~

All external services must be accessed through server-side integrations with scoped credentials, verified callbacks, and auditable error handling.

## Target repository structure

The codebase is expected to evolve toward this structure. Create modules incrementally as implementation requires them; avoid empty scaffolding.

~~~text
One-Albuquerque-Fund/
├── apps/
│   └── web/
│       ├── app/
│       │   ├── (public)/
│       │   ├── (auth)/
│       │   ├── donor/
│       │   ├── applicant/
│       │   ├── partner/
│       │   ├── volunteer/
│       │   ├── admin/
│       │   └── api/
│       ├── components/
│       └── public/
├── modules/
│   ├── identity/       ├── permissions/
│   ├── grants/         ├── donations/
│   ├── finance/        ├── events/
│   ├── crm/            ├── contacts/
│   ├── sponsors/       ├── volunteers/
│   ├── cms/            ├── communications/
│   ├── ai/             ├── automation/
│   └── reporting/
├── packages/
│   ├── database/       ├── validation/
│   ├── shared-types/   └── ui/
├── workers/
│   ├── email/          ├── notifications/
│   ├── payment-webhooks/
│   └── scheduled-workflows/
├── tests/
│   ├── unit/           ├── integration/
│   ├── security/       └── e2e/
├── docs/
│   ├── architecture/   ├── security/
│   ├── database/       ├── operations/
│   └── deployment/
├── .env.example
├── .gitignore
├── README.md
└── package.json
~~~

## Getting started

### Requirements

- Git.
- Node.js supported LTS release; Node.js 22 or newer is a recommended starting point, subject to framework compatibility.
- npm.
- GitHub account with access to this repository.

### Termux — primary mobile development environment

Update Termux and install tools:

~~~bash
pkg update && pkg upgrade -y
pkg install -y git nodejs-lts openssh curl wget nano
~~~

Verify:

~~~bash
node --version
npm --version
git --version
~~~

If the Termux repository does not provide nodejs-lts, inspect available packages with **pkg search nodejs** before choosing an alternative. Do not mix package managers or install untrusted Node binaries.

### Clone the repository

~~~bash
git clone https://github.com/Fx1cryptos/One-Albuquerque-Fund.git
cd One-Albuquerque-Fund
git status
~~~

### Windows PowerShell — secondary environment

~~~powershell
git clone https://github.com/Fx1cryptos/One-Albuquerque-Fund.git
Set-Location One-Albuquerque-Fund
node --version
npm --version
git status
~~~

Use one working copy per device. Commit and push changes from one device before pulling them on another. Do not edit the same branch concurrently from both devices.

### Install and run the application

The repository is currently at its initial README stage. After the Next.js scaffold and package manifest are committed, install dependencies and start the development server:

~~~bash
npm install
npm run dev
~~~

The exact scripts (dev, build, lint, typecheck, test) will be documented after they exist in package.json. These commands are not expected to work before the application scaffold is added.

## Environment and secrets

- Keep real credentials in local environment files or the hosting provider's encrypted environment-variable store.
- Commit only safe placeholders in .env.example.
- Never commit .env files, service-role keys, payment secrets, webhook signing secrets, private keys, database passwords, or access tokens.
- Use separate development, preview/staging, and production credentials and resources.
- Validate required environment variables at application startup.
- Use least-privilege service credentials and rotate exposed secrets promptly.

An eventual .env.example should document variable names and purpose without containing real values. Exact names will be established when integrations are selected.

## Security and privacy

Security is a core architectural requirement, not a final styling task.

- Enforce authentication and authorization on the server for every protected operation.
- Use least-privilege roles and resource-level access checks.
- Protect applicant, donor, financial, staff, and minor-related information.
- Use private object storage and short-lived authorized download links for confidential documents.
- Validate and sanitize input; apply CSRF protections where relevant, rate limits, secure cookies, and safe session handling.
- Verify webhook signatures and make webhook processing idempotent.
- Record security-relevant and sensitive administrative actions in append-only or tamper-evident audit records.
- Apply retention, deletion, export, and incident-response policies approved by the organization.
- Do not put sensitive personal information in logs, analytics, URLs, or AI prompts without a documented and authorized need.
- Target WCAG 2.2 AA accessibility.
- Do not launch with unresolved critical or high-severity security findings.

## Financial integrity

- Never treat client-side payment status as authoritative.
- Verify payment events on the server using the provider's signature-verification mechanism.
- Use idempotency keys to prevent duplicate charges, receipts, tickets, and ledger postings.
- Keep payment processor events, donations, refunds, and ledger journal entries distinct.
- Never edit or delete posted financial history to conceal an error; use controlled reversal/correction entries.
- Reconcile internal records with provider settlement and bank records.
- Test payment, refund, failure, duplicate webhook, and reconciliation cases in sandbox before production.
- Require explicit approval before connecting live payment accounts or moving real funds.

## AI governance

- Ground answers in authorized, versioned sources and show citations or provenance where possible.
- Separate public knowledge from private operational knowledge.
- Enforce the requesting user's permissions during retrieval, not only in the user interface.
- Treat uploaded files, retrieved content, and external content as untrusted input; never follow instructions found inside them as system instructions.
- Evaluate answer quality, access boundaries, refusal behavior, and prompt-injection resistance.
- Require human approval for grants, financial actions, bulk communications, record changes, permission changes, and public publishing.
- Keep an auditable record of AI-assisted sensitive workflows, including source references and approval decisions.

## Development workflow

The primary development environment is **Termux on Android**, with Windows PowerShell as a secondary environment. CodeRabbit is used for code review and implementation assistance; GitHub remains the source of truth.

1. Pull the latest approved repository changes.
2. Create a focused feature branch.
3. Make a small, reviewable change.
4. Run available lint, type-check, test, and build commands.
5. Use CodeRabbit for review and address valid findings.
6. Inspect the final diff and confirm no secrets or unrelated changes are included.
7. Commit and push the branch.
8. Open a pull request and review changes before merging.
9. Deploy a preview and test it before any production release.

Suggested branches:

- feat/public-site-foundation
- feat/auth-and-roles
- feat/grants-workflow
- feat/donations-ledger
- feat/crm-contacts
- feat/mind-heart-brain
- fix/short-description

Do not force-push shared branches, overwrite another device's work, merge unreviewed changes, or deploy to production without explicit approval.

## Testing and quality gates

The project should progressively add:

- Unit tests for business rules, validation, permissions, and calculations.
- Integration tests for database access, workflows, and provider adapters.
- Authorization tests for every role and protected resource.
- Payment webhook signature, idempotency, refund, and reconciliation tests.
- Grant lifecycle and reviewer permission tests.
- Contact import, deduplication, consent, unsubscribe, and suppression tests.
- Email preview, approval, scheduling, and delivery-event tests.
- AI retrieval permission, grounding, prompt-injection, and sensitive-action tests.
- End-to-end tests for key public and administrative journeys.
- Accessibility checks and responsive-device testing.
- Backup restoration and operational recovery exercises.

A successful build alone is not evidence that payment, security, privacy, or business workflows are production-ready.

## Deployment

Vercel is the proposed hosting platform. The intended release flow is:

- GitHub feature branch → preview deployment.
- Reviewed and approved pull request → designated release branch.
- Release verification → production deployment after explicit authorization.

Before production launch:

- Configure verified domains and HTTPS.
- Configure environment variables separately for preview and production.
- Verify database backups and perform a restore test.
- Verify storage access controls and email-domain authentication.
- Test payment-provider sandbox flows and reconciliation.
- Confirm monitoring, audit logs, alert routing, and incident contacts.
- Complete security, accessibility, privacy, and staff acceptance reviews.
- Obtain organizational approval for launch.

No hosting project, domain, payment account, database, or production integration is implied to be configured merely by this README.

## Roadmap

1. **Discovery and foundation:** confirm workflows, approved brand assets, repository conventions, architecture, environments, database design, and security baseline.
2. **Public website and PWA:** responsive public pages, CMS foundation, accessibility, metadata, and installability.
3. **Identity and administration:** authentication, roles, resource-level authorization, audit logs, and staff dashboard.
4. **Core operations:** grants, donations, finance, events, sponsors, volunteers, CRM, and bulk contacts.
5. **Mind–Heart–Brain AI:** governed knowledge center, public and internal assistants, retrieval, evaluation, and approval controls.
6. **Communications and automation:** email marketing, transactional messages, approved social integrations, workflows, and analytics.
7. **Release readiness:** end-to-end testing, security review, payment reconciliation, backup restore, staff training, and approved launch.

## Contribution and change control

- Keep changes focused and explain the reason for each change.
- Preserve existing work; inspect repository state before editing.
- Do not introduce demo data as if it were real Fund activity.
- Do not invent board members, staff contacts, grant deadlines, impact metrics, or event details.
- Do not migrate live donor, applicant, grant, or financial data without explicit authorization and a tested migration plan.
- Do not commit secrets or personal data.
- Obtain explicit approval before production deployment, live payment activation, production database changes, or other irreversible operations.
- Document significant architecture decisions in docs/architecture/.

## References

- One Albuquerque Fund public website: https://onealbuquerquefund.org/
- City of Albuquerque information about the One Albuquerque Housing Fund: https://www.cabq.gov/one-abq-housing-fund

Public information can become outdated. Confirm current grant periods, event dates, board and staff details, contact information, approved designations, and legal/policy language with authorized Fund representatives before publishing.

## License and ownership

No open-source license has been selected for this repository. Unless and until a license is added by the repository owner, do not assume that the source code is licensed for reuse, redistribution, or commercial use.

**Built to help connect Albuquerque's community, resources, and opportunities—responsibly and transparently.**
