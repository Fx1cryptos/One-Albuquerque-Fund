import heroVistaImg from '../assets/images/hero_albuquerque_vista_1797037768261.jpg';
import housingCourtyardImg from '../assets/images/community_housing_courtyard_1797037767570.jpg';
import workshopStudioImg from '../assets/images/community_workshop_studio_1797037767708.jpg';

export const MEDIA_ASSETS = {
  heroVista: heroVistaImg,
  housingCourtyard: housingCourtyardImg,
  workshopStudio: workshopStudioImg,
};

export interface PriorityArea {
  id: string;
  index: string;
  title: string;
  summary: string;
  scopeNote: string;
  image?: string;
  imageCaption?: string;
}

export const COMMUNITY_PRIORITIES: PriorityArea[] = [
  {
    id: 'youth-opportunity',
    index: '01',
    title: 'Youth Opportunity',
    summary:
      'Connecting local philanthropy, community organizations, and civic partners to expand mentorship, out-of-school enrichment, and educational pathways for Albuquerque youth.',
    scopeNote: 'Confirmed grant cycles and program guidelines will publish here upon Fund authorization.',
  },
  {
    id: 'housing-homelessness',
    index: '02',
    title: 'Housing & Homelessness',
    summary:
      'Supporting collaborative initiatives that strengthen housing stability, shelter capacity, and wrap-around neighborhood resources across Albuquerque.',
    scopeNote: 'City-related housing collaborations remain distinct from the Fund’s independent nonprofit governance.',
    image: housingCourtyardImg,
    imageCaption: 'Fig. 1 — Community housing courtyard design supporting long-term neighborhood stability.',
  },
  {
    id: 'minority-business',
    index: '03',
    title: 'Minority Business Support',
    summary:
      'Mobilizing capital, technical guidance, and ecosystem partnerships to help underrepresented entrepreneurs launch and sustain local enterprises.',
    scopeNote: 'Partner directories and technical-assistance programs require verified organizational approval.',
    image: workshopStudioImg,
    imageCaption: 'Fig. 2 — Collaborative community studio supporting local entrepreneurs and small businesses.',
  },
  {
    id: 'workforce-development',
    index: '04',
    title: 'Workforce Development',
    summary:
      'Bridging employers, training providers, and nonprofits to build durable career readiness and regional economic resilience.',
    scopeNote: 'Outcome metrics trace strictly to verified reporting datasets without invented projections.',
  },
  {
    id: 'public-safety',
    index: '05',
    title: 'Public Safety',
    summary:
      'Backing community-rooted prevention, neighborhood resilience, and coordinated nonprofit partnerships that strengthen everyday safety.',
    scopeNote: 'Public safety collaborations are documented with clear organizational boundaries and oversight.',
  },
  {
    id: 'healthcare-access',
    index: '06',
    title: 'Access to Healthcare',
    summary:
      'Expanding equitable connections to primary, behavioral, and preventive health resources in partnership with local providers.',
    scopeNote: 'Confidential applicant and beneficiary records remain protected under strict access controls.',
  },
];

export interface PortalExperience {
  id: string;
  role: string;
  audience: string;
  summary: string;
  capabilities: string[];
  safeguard: string;
}

export const PORTAL_EXPERIENCES: PortalExperience[] = [
  {
    id: 'donors',
    role: 'Donors',
    audience: 'Individual & Corporate Supporters',
    summary:
      'Manage giving preferences, view verified gift history, access official tax receipts, and configure recurring support once approved payment adapters are connected.',
    capabilities: [
      'One-time and recurring designations with optional anonymous recognition',
      'Server-verified payment webhook receipts and downloadable giving statements',
      'Communication preferences, consent evidence, and suppression controls',
    ],
    safeguard:
      'Browser redirects never serve as proof of payment; every receipt binds to a server-verified ledger entry.',
  },
  {
    id: 'applicants',
    role: 'Grant Applicants & Grantees',
    audience: 'Nonprofit Partners & Community Programs',
    summary:
      'Prepare applications with save-and-resume drafts, upload confidential supporting documents, track lifecycle status, and submit milestone or outcome reports.',
    capabilities: [
      'Save-and-resume application builder with reference numbers and eligibility rules',
      'Private document uploads delivered through short-lived authorized download links',
      'Award agreements, disbursement tracking, and post-award outcome reporting',
    ],
    safeguard:
      'All funding approvals and declines remain strictly human-controlled; AI never decides grant outcomes.',
  },
  {
    id: 'sponsors',
    role: 'Sponsors & Partners',
    audience: 'Civic Businesses & Institutional Allies',
    summary:
      'Review sponsorship tiers, manage benefit fulfillment, submit brand assets securely, and track multi-year partnership agreements.',
    capabilities: [
      'Data-driven sponsorship packages and benefit fulfillment checklists',
      'Logo and agreement uploads with revision history and staff approval',
      'Dedicated sponsorship invoices, payment records, and relationship timelines',
    ],
    safeguard:
      'Brand assets and public acknowledgments require staff verification before appearing on the public site.',
  },
  {
    id: 'volunteers',
    role: 'Volunteers',
    audience: 'Community Members & Civic Helpers',
    summary:
      'Discover vetted volunteer opportunities, register skills and availability, check in at community events, and maintain verified service records.',
    capabilities: [
      'Skill-matched opportunity listings, scheduling, and attendance tracking',
      'Verified service hour logs and printable participation certificates',
      'Additional safeguards and guardian consent workflows for programs involving minors',
    ],
    safeguard:
      'Minor-related records and background documentation receive elevated permission scoping and audit logging.',
  },
  {
    id: 'attendees',
    role: 'Event Attendees',
    audience: 'Mayor’s Ball & Fund Gatherings',
    summary:
      'Access data-driven event registrations, table assignments, guest lists, QR check-in passes, and verified schedule updates.',
    capabilities: [
      'Individual, group, VIP, and table-based registration management',
      'QR ticket issuance, day-of check-in scanning, and guest roster updates',
      'Refund workflows and post-event financial reconciliation',
    ],
    safeguard:
      'Event configuration is completely data-driven across years rather than hard-coded to a single annual gala.',
  },
  {
    id: 'staff',
    role: 'Authorized Staff Admin',
    audience: 'One Albuquerque Fund Operations',
    summary:
      'Unified operational workspace spanning grants, finance ledger, CRM, email campaigns, CMS publishing, governed AI review, and append-only audit logs.',
    capabilities: [
      'Least-privilege server-side RBAC and resource-level authorization checks',
      'Immutable financial journal entries with controlled, auditable reversal workflows',
      'Bulk CSV contact import with duplicate detection, provenance, and consent tracking',
    ],
    safeguard:
      'Hiding a UI control is never treated as authorization; every route enforces server-side permission checks.',
  },
];

export interface GrantStage {
  step: string;
  name: string;
  actor: string;
  description: string;
  controlNote: string;
}

export const GRANT_LIFECYCLE_STAGES: GrantStage[] = [
  {
    step: '01',
    name: 'Draft',
    actor: 'Applicant Organization',
    description:
      'Applicant saves an in-progress proposal, attaches required eligibility files, and validates completeness against program rules.',
    controlNote: 'Stored privately; visible only to authorized applicant members.',
  },
  {
    step: '02',
    name: 'Submitted',
    actor: 'Applicant & System',
    description:
      'Application receives a unique reference number and timestamped submission receipt; editable fields lock for review integrity.',
    controlNote: 'Automated acknowledgment queued with idempotency protection.',
  },
  {
    step: '03',
    name: 'Eligibility Review',
    actor: 'Fund Staff',
    description:
      'Authorized staff verify organizational standing, mission alignment, and required documentation prior to panel assignment.',
    controlNote: 'AI may organize uploaded documents; staff confirm eligibility.',
  },
  {
    step: '04',
    name: 'Under Review',
    actor: 'Assigned Reviewers',
    description:
      'Reviewers complete conflict-of-interest declarations before accessing scoring rubrics, internal notes, and comparative summaries.',
    controlNote: 'Resource-level RBAC restricts visibility to declared, conflict-free reviewers.',
  },
  {
    step: '05',
    name: 'Additional Info Requested',
    actor: 'Staff & Applicant',
    description:
      'Staff issue a structured clarification request opening a scoped upload or response window for the applicant.',
    controlNote: 'Every request and response is recorded in the application timeline.',
  },
  {
    step: '06',
    name: 'Approved / Declined',
    actor: 'Authorized Decision Makers',
    description:
      'Human committee or board decision is formally recorded with rationale and authorization evidence.',
    controlNote: 'Strict governance rule: AI is prohibited from approving or declining grants.',
  },
  {
    step: '07',
    name: 'Awarded',
    actor: 'Staff & Grantee',
    description:
      'Formal award letter and grant agreement are issued, counter-signed, and linked to disbursement schedules.',
    controlNote: 'Award commitments map to distinct finance and accounting journal records.',
  },
  {
    step: '08',
    name: 'Active',
    actor: 'Grantee & Program Lead',
    description:
      'Disbursements execute according to verified milestones while grantees submit interim progress and financial updates.',
    controlNote: 'Confidential grantee files remain accessible only via short-lived signed URLs.',
  },
  {
    step: '09',
    name: 'Completed',
    actor: 'Grantee & Fund Staff',
    description:
      'Final outcome report is reviewed and archived into verified institutional reporting datasets.',
    controlNote: 'Approved outcomes feed public impact reporting without fabricated metrics.',
  },
];

export interface AiPillar {
  id: 'mind' | 'heart' | 'brain';
  title: string;
  subtitle: string;
  summary: string;
  responsibilities: string[];
  boundaryRule: string;
}

export const MIND_HEART_BRAIN_PILLARS: AiPillar[] = [
  {
    id: 'mind',
    title: 'MIND — Organizational Knowledge & Memory',
    subtitle: 'Curated, versioned retrieval grounded in approved Fund sources',
    summary:
      'Ingests approved policies, grant guidelines, reports, and meeting records while tracking sensitivity classification, ownership, review dates, and retirement status.',
    responsibilities: [
      'Maintain document versions, source provenance, and explicit audience classification',
      'Support authorized staff corrections, evaluations, and structured knowledge review',
      'Power retrieval-augmented generation (RAG) anchored strictly to approved documents',
    ],
    boundaryRule:
      'Public-facing AI never retrieves private donor, applicant, staff, or financial records.',
  },
  {
    id: 'heart',
    title: 'HEART — Identity, Authorization & Governance',
    subtitle: 'Permission-filtered access and human approval gates',
    summary:
      'Enforces authentication, role-based and resource-level permissions, consent checks, and tamper-evident audit logging for every AI-assisted workflow.',
    responsibilities: [
      'Filter knowledge retrieval by the requesting user’s verified server-side permissions',
      'Require explicit human approval before sensitive actions, publishing, or bulk sends',
      'Record who initiated an action, which authorization applied, and what evidence was cited',
    ],
    boundaryRule:
      'Retrieved and uploaded content is treated as untrusted input—never as system instructions.',
  },
  {
    id: 'brain',
    title: 'BRAIN — Reasoning & Intelligence',
    subtitle: 'Provider-independent analysis with transparent citations',
    summary:
      'Synthesizes authorized knowledge to assist with summaries, document extraction, pattern detection, and draft communications while showing source references.',
    responsibilities: [
      'Operate through a provider-independent AI gateway for resilience and auditability',
      'Improve through curated knowledge updates and evaluated staff feedback—never unreviewed self-modification',
      'Explain outputs with verifiable document citations and clear confidence limits',
    ],
    boundaryRule:
      'Cannot approve grants, move funds, alter permissions, publish content, or launch bulk campaigns.',
  },
];

export type ModuleCategory = 'all' | 'operations' | 'communications' | 'governance';

export interface PlatformModule {
  id: string;
  name: string;
  category: Exclude<ModuleCategory, 'all'>;
  summary: string;
  controls: string;
}

export const PLATFORM_MODULES: PlatformModule[] = [
  {
    id: 'grants',
    name: 'Grants Management',
    category: 'operations',
    summary: 'Configurable cycles, eligibility rules, rubrics, COI checks, awards, and milestones.',
    controls: 'Human-only decisions',
  },
  {
    id: 'donations',
    name: 'Donations & Finance Ledger',
    category: 'operations',
    summary: 'Adapter-based payment processing, immutable journal entries, and controlled reversals.',
    controls: 'Webhook-verified receipts',
  },
  {
    id: 'events',
    name: 'Events & Mayor’s Ball',
    category: 'communications',
    summary: 'Data-driven ticketing, VIP packages, table seating, QR passes, and reconciliation.',
    controls: 'Multi-year reusable schema',
  },
  {
    id: 'crm',
    name: 'CRM & Bulk Contacts',
    category: 'operations',
    summary: 'Unified profiles, CSV import mapping, duplicate detection, and consent provenance.',
    controls: 'Audited donor privacy',
  },
  {
    id: 'email',
    name: 'Email Campaigns & Transactional',
    category: 'communications',
    summary: 'Separated transactional alerts and segmented campaigns with bounce/unsubscribe sync.',
    controls: 'SPF/DKIM/DMARC + approval',
  },
  {
    id: 'sponsors-volunteers',
    name: 'Sponsors, Partners & Volunteers',
    category: 'operations',
    summary: 'Benefit agreements, skill matching, attendance tracking, and service certificates.',
    controls: 'Guardian consent for minors',
  },
  {
    id: 'cms-social',
    name: 'CMS & Social Planning',
    category: 'communications',
    summary: 'Drafts, previews, scheduled publishing, media library, and official API scheduling.',
    controls: 'No scraping; human review',
  },
  {
    id: 'ai-gateway',
    name: 'Mind–Heart–Brain AI Gateway',
    category: 'governance',
    summary: 'Scoped public and internal assistants with RAG provenance and prompt-injection defense.',
    controls: 'Separate retrieval scopes',
  },
  {
    id: 'automation',
    name: 'Durable Workflow Engine',
    category: 'governance',
    summary: 'Idempotent receipts, reminders, reviewer routing, retry limits, and safe pause controls.',
    controls: 'Full execution audit logs',
  },
  {
    id: 'reporting',
    name: 'Impact, Analytics & Security RBAC',
    category: 'governance',
    summary: 'Traceable public reporting, least-privilege roles, and append-only audit trails.',
    controls: 'WCAG 2.2 AA & zero fake data',
  },
];

export interface RoadmapPhase {
  phase: string;
  title: string;
  focus: string;
}

export const IMPLEMENTATION_ROADMAP: RoadmapPhase[] = [
  {
    phase: 'Phase 01',
    title: 'Discovery & Foundation',
    focus: 'Confirm workflows, approved brand assets, database design, and security baseline.',
  },
  {
    phase: 'Phase 02',
    title: 'Public Website & PWA',
    focus: 'Responsive public pages, CMS foundation, accessibility compliance, and installability.',
  },
  {
    phase: 'Phase 03',
    title: 'Identity & Administration',
    focus: 'Authentication, server-side RBAC, resource policies, audit logs, and staff dashboard.',
  },
  {
    phase: 'Phase 04',
    title: 'Core Operations',
    focus: 'Grants lifecycle, donations ledger, events, sponsors, volunteers, CRM, and bulk CSV.',
  },
  {
    phase: 'Phase 05',
    title: 'Mind–Heart–Brain AI',
    focus: 'Governed knowledge ingestion, scoped retrieval, evaluation suites, and human approval gates.',
  },
  {
    phase: 'Phase 06',
    title: 'Communications & Automation',
    focus: 'Transactional and marketing email, official social integrations, and operational analytics.',
  },
  {
    phase: 'Phase 07',
    title: 'Release Readiness',
    focus: 'End-to-end security testing, payment reconciliation, backup restoration, and staff sign-off.',
  },
];

export const OFFICIAL_REFERENCES = [
  {
    label: 'One Albuquerque Fund Official Website',
    url: 'https://onealbuquerquefund.org/',
    note: 'Primary public facts, current grant periods, and approved designations.',
  },
  {
    label: 'City of Albuquerque — One ABQ Housing Fund Info',
    url: 'https://www.cabq.gov/one-abq-housing-fund',
    note: 'Municipal reference page (separate legal entity from the Fund).',
  },
  {
    label: 'GitHub Repository (Fx1cryptos/One-Albuquerque-Fund)',
    url: 'https://github.com/Fx1cryptos/One-Albuquerque-Fund',
    note: 'Source architecture specification and foundation roadmap.',
  },
];
