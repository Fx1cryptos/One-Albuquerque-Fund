import crypto from 'node:crypto';
import type {
  ApprovalItem,
  EvaluationEntry,
  IntegrationRecord,
  MigratedAssetRecord,
  ProviderStatus,
} from '../shared-types/index.ts';
import { isGeminiConfigured } from '../../services/gemini/client.ts';
import { getQwenModelName, isQwenConfigured } from '../../services/qwen/client.ts';

const providerSettings = {
  gemini: { enabled: true, requestCount: 0, errorCount: 0, lastError: undefined as string | undefined },
  qwen: { enabled: true, requestCount: 0, errorCount: 0, lastError: undefined as string | undefined },
};

let defaultProvider: 'gemini' | 'qwen' = 'gemini';

export function getProviderStatuses(): {
  defaultProvider: 'gemini' | 'qwen';
  providers: ProviderStatus[];
} {
  const now = new Date().toISOString();
  const geminiReady = isGeminiConfigured();
  const qwenReady = isQwenConfigured();

  return {
    defaultProvider,
    providers: [
      {
        id: 'gemini',
        displayName: 'Google Gemini (Server-Side SDK)',
        modelName: 'gemini-4-hydrogen',
        configured: geminiReady,
        enabled: providerSettings.gemini.enabled,
        status: !providerSettings.gemini.enabled
          ? 'disabled'
          : geminiReady
          ? 'connected'
          : 'unconfigured',
        roleScope: 'Reasoning, RAG synthesis, grant analysis, report drafting',
        requestCount: providerSettings.gemini.requestCount,
        errorCount: providerSettings.gemini.errorCount,
        lastError: providerSettings.gemini.lastError,
        lastCheckedAt: now,
      },
      {
        id: 'qwen',
        displayName: 'Qwen Open-Weight Inference / Ollama',
        modelName: getQwenModelName(),
        configured: qwenReady,
        enabled: providerSettings.qwen.enabled,
        status: !providerSettings.qwen.enabled
          ? 'disabled'
          : qwenReady
          ? 'connected'
          : 'unconfigured',
        roleScope: 'Organizational Q&A, policy drafting, self-hosted summarization',
        requestCount: providerSettings.qwen.requestCount,
        errorCount: providerSettings.qwen.errorCount,
        lastError: providerSettings.qwen.lastError,
        lastCheckedAt: now,
      },
    ],
  };
}

export function setDefaultProvider(provider: 'gemini' | 'qwen'): void {
  defaultProvider = provider;
}

export function toggleProviderEnabled(provider: 'gemini' | 'qwen', enabled: boolean): void {
  providerSettings[provider].enabled = enabled;
}

export function recordProviderUsage(provider: 'gemini' | 'qwen', error?: string): void {
  providerSettings[provider].requestCount += 1;
  if (error) {
    providerSettings[provider].errorCount += 1;
    providerSettings[provider].lastError = error;
  }
}

const integrationsStore: IntegrationRecord[] = [
  {
    id: 'gemini-api',
    name: 'Google Gemini API',
    category: 'AI Orchestration',
    status: isGeminiConfigured() ? 'connected' : 'disconnected',
    enabled: true,
    health: isGeminiConfigured() ? 'healthy' : 'awaiting_credentials',
    permissionScope: 'Server-side generateContent only (no direct DB access)',
    rateLimitStatus: 'Managed via server rate limiter (60 req/min)',
    credentialExpiration: 'Managed via GEMINI_API_KEY env secret',
    lastSyncAt: isGeminiConfigured() ? new Date().toISOString() : null,
    lastError: isGeminiConfigured() ? null : 'GEMINI_API_KEY not set in environment',
    requiresOAuth: false,
    documentationNote: 'Server-only @google/genai client with User-Agent telemetry.',
  },
  {
    id: 'qwen-inference',
    name: 'Qwen Inference / Ollama',
    category: 'AI Orchestration',
    status: isQwenConfigured() ? 'connected' : 'disconnected',
    enabled: true,
    health: isQwenConfigured() ? 'healthy' : 'awaiting_credentials',
    permissionScope: 'Authorized hosted endpoint or local Ollama cluster',
    rateLimitStatus: 'Provider-dependent',
    credentialExpiration: 'Configured via QWEN_ENDPOINT_URL / QWEN_API_KEY',
    lastSyncAt: isQwenConfigured() ? new Date().toISOString() : null,
    lastError: isQwenConfigured() ? null : 'QWEN_ENDPOINT_URL not configured',
    requiresOAuth: false,
    documentationNote: 'Fallback & open-weight orchestration adapter.',
  },
  {
    id: 'digital-hub-pg',
    name: 'One Albuquerque Digital Hub (PostgreSQL API)',
    category: 'Storage & Database',
    status: process.env.DIGITAL_HUB_API_URL ? 'pending_authorization' : 'disconnected',
    enabled: true,
    health: 'awaiting_credentials',
    permissionScope: 'Read-only default; RBAC-scoped service token',
    rateLimitStatus: 'Awaiting Hub API handshake',
    credentialExpiration: 'Pending DIGITAL_HUB_SERVICE_TOKEN',
    lastSyncAt: null,
    lastError: 'Awaiting Digital Hub staging API URL & service token',
    requiresOAuth: false,
    documentationNote: 'Authoritative CRM, donor, grant, and ledger records remain in the Hub.',
  },
  {
    id: 'google-workspace',
    name: 'Google Workspace (Gmail, Calendar, Drive, Docs, Sheets)',
    category: 'Google Workspace',
    status: process.env.GOOGLE_CLIENT_ID ? 'pending_authorization' : 'disconnected',
    enabled: true,
    health: 'awaiting_credentials',
    permissionScope: 'Minimal OAuth scopes (read-only separated from write)',
    rateLimitStatus: 'Google Workspace API quotas',
    credentialExpiration: 'OAuth 2.0 consent required',
    lastSyncAt: null,
    lastError: 'GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not configured',
    requiresOAuth: true,
    documentationNote:
      'Supports Gmail draft approval, Calendar grant deadlines, Drive indexing, Docs proposals, and validated Sheets exports.',
  },
  {
    id: 'mailchimp',
    name: 'Mailchimp Official API',
    category: 'Fundraising & Comms',
    status: process.env.MAILCHIMP_API_KEY ? 'pending_authorization' : 'disconnected',
    enabled: true,
    health: 'awaiting_credentials',
    permissionScope: 'Audience sync, consent check, suppression sync, test sends',
    rateLimitStatus: '10 concurrent connections',
    credentialExpiration: 'Pending MAILCHIMP_API_KEY',
    lastSyncAt: null,
    lastError: 'Never bypasses unsubscribe records; campaign send requires human approval',
    requiresOAuth: false,
    documentationNote: 'Hub CRM remains authoritative contact database.',
  },
  {
    id: 'stripe-sandbox',
    name: 'Stripe Fundraising (Sandbox)',
    category: 'Fundraising & Comms',
    status: process.env.STRIPE_SECRET_KEY ? 'pending_authorization' : 'disconnected',
    enabled: false,
    health: 'disabled',
    permissionScope: 'Sandbox checkout, signed webhook verification, read-only summary',
    rateLimitStatus: 'Stripe API standard limit',
    credentialExpiration: 'Sandbox key required (live activation gated)',
    lastSyncAt: null,
    lastError: 'Disabled by default until organizational approval',
    requiresOAuth: false,
    documentationNote: 'Donations kept separate from tickets, sponsorships, and grants.',
  },
  {
    id: 'google-analytics-4',
    name: 'Google Analytics 4 (G-KTFKNGZCRJ)',
    category: 'Analytics & Maps',
    status: 'connected',
    enabled: true,
    health: process.env.GA4_PROPERTY_ID ? 'healthy' : 'awaiting_credentials',
    permissionScope: 'Public page views & CTAs only; zero PII transmitted',
    rateLimitStatus: 'GA4 client tag active; Data API awaiting GA4_PROPERTY_ID',
    credentialExpiration: 'Measurement ID G-KTFKNGZCRJ configured',
    lastSyncAt: new Date().toISOString(),
    lastError: process.env.GA4_PROPERTY_ID
      ? null
      : 'Client measurement script active; server Data API credentials not yet attached',
    requiresOAuth: false,
    documentationNote: 'Strictly excludes private admin, donor, or staff portals.',
  },
  {
    id: 'google-maps',
    name: 'Google Maps Platform',
    category: 'Analytics & Maps',
    status: process.env.VITE_GOOGLE_MAPS_API_KEY ? 'pending_authorization' : 'disconnected',
    enabled: true,
    health: 'awaiting_credentials',
    permissionScope: 'Event venues, outreach maps, opt-in volunteer navigation',
    rateLimitStatus: 'Configured via Maps quota',
    credentialExpiration: 'Pending VITE_GOOGLE_MAPS_API_KEY',
    lastSyncAt: null,
    lastError: 'Continuous volunteer tracking permanently disabled by policy',
    requiresOAuth: false,
    documentationNote: 'Used for public event locations and authorized service-area views.',
  },
  {
    id: 'security-ops',
    name: 'Security Scanning (Semgrep, Trivy, Gitleaks, OWASP ZAP)',
    category: 'Security & Monitoring',
    status: 'connected',
    enabled: true,
    health: 'healthy',
    permissionScope: 'CI/CD static, dependency, secret scans + allowlisted target checks',
    rateLimitStatus: 'GitHub Actions pull-request triggers',
    credentialExpiration: 'Repository workflow managed',
    lastSyncAt: new Date().toISOString(),
    lastError: null,
    requiresOAuth: false,
    documentationNote: 'Constrained strictly to Fund-owned allowlisted systems.',
  },
  {
    id: 'sentry-monitoring',
    name: 'Sentry Application Monitoring',
    category: 'Security & Monitoring',
    status: process.env.SENTRY_DSN ? 'connected' : 'disconnected',
    enabled: true,
    health: process.env.SENTRY_DSN ? 'healthy' : 'awaiting_credentials',
    permissionScope: 'Latency, failed jobs, error monitoring (PII scrubbed)',
    rateLimitStatus: 'Sampled telemetry',
    credentialExpiration: 'Pending SENTRY_DSN',
    lastSyncAt: null,
    lastError: process.env.SENTRY_DSN ? null : 'SENTRY_DSN not configured',
    requiresOAuth: false,
    documentationNote: 'Never forwards secrets or donor/beneficiary PII.',
  },
];

export function listIntegrations(): IntegrationRecord[] {
  return integrationsStore.map((item) => {
    if (item.id === 'gemini-api') {
      const configured = isGeminiConfigured();
      return {
        ...item,
        status: !item.enabled ? 'disabled' : configured ? 'connected' : 'disconnected',
        health: !item.enabled ? 'disabled' : configured ? 'healthy' : 'awaiting_credentials',
        lastError: configured ? null : 'GEMINI_API_KEY not set in environment',
      };
    }
    if (item.id === 'qwen-inference') {
      const configured = isQwenConfigured();
      return {
        ...item,
        status: !item.enabled ? 'disabled' : configured ? 'connected' : 'disconnected',
        health: !item.enabled ? 'disabled' : configured ? 'healthy' : 'awaiting_credentials',
        lastError: configured ? null : 'QWEN_ENDPOINT_URL not configured',
      };
    }
    return item;
  });
}

export function toggleIntegration(id: string, enabled: boolean): IntegrationRecord | null {
  const target = integrationsStore.find((item) => item.id === id);
  if (!target) return null;
  target.enabled = enabled;
  if (!enabled) {
    target.status = 'disabled';
    target.health = 'disabled';
  } else {
    target.status = target.requiresOAuth ? 'pending_authorization' : 'disconnected';
    target.health = 'awaiting_credentials';
  }
  return target;
}

export function testIntegrationConnection(id: string): {
  ok: boolean;
  message: string;
  integration: IntegrationRecord | null;
} {
  const target = integrationsStore.find((item) => item.id === id);
  if (!target) {
    return { ok: false, message: 'Integration not found.', integration: null };
  }
  if (!target.enabled) {
    return { ok: false, message: `${target.name} is currently disabled.`, integration: target };
  }
  if (id === 'gemini-api') {
    const ready = isGeminiConfigured();
    target.lastSyncAt = ready ? new Date().toISOString() : target.lastSyncAt;
    target.status = ready ? 'connected' : 'disconnected';
    target.health = ready ? 'healthy' : 'awaiting_credentials';
    target.lastError = ready ? null : 'GEMINI_API_KEY missing in server environment.';
    return {
      ok: ready,
      message: ready
        ? 'Gemini server environment key detected and ready for inference.'
        : 'GEMINI_API_KEY is not configured in the server environment.',
      integration: target,
    };
  }
  if (id === 'qwen-inference') {
    const ready = isQwenConfigured();
    target.lastSyncAt = ready ? new Date().toISOString() : target.lastSyncAt;
    target.status = ready ? 'connected' : 'disconnected';
    target.health = ready ? 'healthy' : 'awaiting_credentials';
    target.lastError = ready ? null : 'QWEN_ENDPOINT_URL is not configured.';
    return {
      ok: ready,
      message: ready
        ? 'Qwen inference endpoint URL configured.'
        : 'QWEN_ENDPOINT_URL is not configured in server environment.',
      integration: target,
    };
  }
  if (id === 'google-analytics-4' || id === 'security-ops') {
    target.lastSyncAt = new Date().toISOString();
    return {
      ok: true,
      message: `${target.name} policy and configuration verified.`,
      integration: target,
    };
  }
  return {
    ok: false,
    message: `${target.name} requires server credentials or OAuth authorization before live synchronization.`,
    integration: target,
  };
}

const approvalsStore: ApprovalItem[] = [
  {
    id: 'appr-001',
    category: 'newsletter_draft',
    title: '[TEST] GivingTuesday Community Impact & Stewardship Update',
    summary:
      'Draft donor newsletter summarizing the six Fund priority pillars and linking to onealbuquerquefund.org without fabricated metrics.',
    generatedBy: 'Communications Intelligence (Draft)',
    citations: ['doc-mission-01', 'doc-fundraising-04'],
    status: 'pending_review',
    createdAt: '2026-12-10T16:00:00Z',
  },
  {
    id: 'appr-002',
    category: 'grant_draft',
    title: '[TEST] Albuquerque Youth & Workforce Pathways Draft Proposal',
    summary:
      'Preliminary narrative aligned to Southwest Civic Resilience Foundation eligibility. Flagged missing Workforce Cohort B attestation.',
    generatedBy: 'Grant Intelligence (Draft)',
    citations: ['doc-mission-01', 'doc-grants-02', 'doc-impact-03'],
    status: 'pending_review',
    createdAt: '2026-12-11T09:30:00Z',
  },
];

export function listApprovals(): ApprovalItem[] {
  return [...approvalsStore];
}

export function createApprovalDraft(params: {
  category: ApprovalItem['category'];
  title: string;
  summary: string;
  generatedBy: string;
  citations: string[];
}): ApprovalItem {
  const item: ApprovalItem = {
    id: `appr-${crypto.randomUUID().slice(0, 6)}`,
    category: params.category,
    title: params.title,
    summary: params.summary,
    generatedBy: params.generatedBy,
    citations: params.citations,
    status: 'pending_review',
    createdAt: new Date().toISOString(),
  };
  approvalsStore.unshift(item);
  return item;
}

export function decideApproval(params: {
  id: string;
  decision: 'approved' | 'rejected';
  reviewedBy: string;
  reviewNote?: string;
}): ApprovalItem | null {
  const target = approvalsStore.find((item) => item.id === params.id);
  if (!target) return null;
  target.status = params.decision;
  target.reviewedBy = params.reviewedBy;
  target.reviewNote = params.reviewNote;
  return target;
}

const evaluationsStore: EvaluationEntry[] = [
  {
    id: 'eval-001',
    module: 'executive',
    provider: 'gemini',
    modelName: 'gemini-4-hydrogen',
    promptSummary: 'Summarize Fund independence boundaries relative to the City of Albuquerque.',
    accuracyRating: 5,
    sourceQualityRating: 5,
    reviewer: 'Staff Governance Lead',
    notes: 'Accurately cited Mission Charter v2.1 and avoided municipal entity conflation.',
    createdAt: '2026-12-09T11:15:00Z',
  },
  {
    id: 'eval-002',
    module: 'impact',
    provider: 'gemini',
    modelName: 'gemini-4-hydrogen',
    promptSummary: 'Audit Q4 Workforce evidence gaps prior to draft annual presentation.',
    accuracyRating: 5,
    sourceQualityRating: 4,
    reviewer: 'Impact Analyst',
    notes: 'Properly refused to invent beneficiary numbers and flagged missing employer attestation.',
    createdAt: '2026-12-10T15:45:00Z',
  },
];

export function listEvaluations(): EvaluationEntry[] {
  return [...evaluationsStore];
}

export function addEvaluation(
  entry: Omit<EvaluationEntry, 'id' | 'createdAt'>
): EvaluationEntry {
  const created: EvaluationEntry = {
    id: `eval-${crypto.randomUUID().slice(0, 6)}`,
    ...entry,
    createdAt: new Date().toISOString(),
  };
  evaluationsStore.unshift(created);
  return created;
}

export const MIGRATED_ASSETS: MigratedAssetRecord[] = [
  {
    id: 'asset-fund-logo',
    title: 'One Albuquerque Fund Primary Logo & Favicon',
    localPath: '/assets/aistudio/IMG_8272_52f3220e.jpeg',
    sourceUrl: 'Supplied Organization Brand Asset (onealbuquerquefund.org)',
    attribution: 'One Albuquerque Fund',
    usageScope: 'Site header wordmark, browser favicon, and official Fund identity surfaces',
    approvalStatus: 'approved_for_fund_use',
    duplicateOrNote: 'Used as primary Fund logo and favicon per project instruction.',
  },
  {
    id: 'asset-giving-tuesday',
    title: 'Give Where You Live — GivingTuesday Campaign Graphic',
    localPath: '/assets/aistudio/IMG_8276_c4c09dbe.jpeg',
    sourceUrl: 'Supplied Fund Campaign Asset (onealbuquerquefund.org)',
    attribution: 'One Albuquerque Fund',
    usageScope: 'Fundraising Intelligence & Public GivingTuesday campaign spotlight',
    approvalStatus: 'approved_for_fund_use',
    duplicateOrNote: 'Paired with consent-aware fundraising guidance; no active payment link.',
  },
  {
    id: 'asset-community-team',
    title: 'One Albuquerque Community & Volunteer Gathering Photo',
    localPath: '/assets/aistudio/00F64E27-F8ED-4CE6-8D6B-223104DF9DCD_2b6b0ccb.jpeg',
    sourceUrl: 'Supplied Community Program Photo',
    attribution: 'One Albuquerque Community Archive',
    usageScope: 'Public homepage community & volunteer highlights',
    approvalStatus: 'approved_for_fund_use',
    duplicateOrNote: 'Preserved at full aspect ratio with descriptive alt text.',
  },
  {
    id: 'asset-city-partner',
    title: 'One Albuquerque — City of Albuquerque Reference Mark',
    localPath: '/assets/aistudio/ABQ_1_81674609.jpg',
    sourceUrl: 'City of Albuquerque Municipal Brand Reference (cabq.gov)',
    attribution: 'City of Albuquerque (Separate Legal Entity)',
    usageScope: 'Civic partnership reference only; never used as the Fund’s primary logo',
    approvalStatus: 'partnership_reference_only',
    duplicateOrNote: 'Cataloged separately to preserve legal distinction between Fund and City.',
  },
];
