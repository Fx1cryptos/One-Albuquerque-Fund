export type UserRole =
  | 'public_viewer'
  | 'staff_analyst'
  | 'program_officer'
  | 'communications_lead'
  | 'super_admin';

export type AIProviderId = 'gemini' | 'qwen';

export type AIModuleId =
  | 'executive'
  | 'knowledge'
  | 'grants'
  | 'impact'
  | 'fundraising'
  | 'communications';

export type SensitivityLevel = 'public' | 'internal' | 'restricted';

export interface KnowledgeDocument {
  id: string;
  title: string;
  department: string;
  fileType: 'PDF' | 'DOCX' | 'CSV' | 'XLSX' | 'MD' | 'TXT';
  version: string;
  sourceRef: string;
  sensitivity: SensitivityLevel;
  status: 'approved' | 'outdated' | 'conflict_flagged' | 'pending_review';
  conflictNote?: string;
  uploadedBy: string;
  updatedAt: string;
  checksumSha256: string;
  sizeBytes: number;
  content: string;
}

export interface DocumentCorrection {
  id: string;
  documentId: string;
  submittedBy: string;
  note: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface CitationRef {
  documentId: string;
  title: string;
  version: string;
  sourceRef: string;
  excerpt: string;
}

export interface AIQueryRequest {
  module: AIModuleId;
  provider: AIProviderId;
  prompt: string;
  role: UserRole;
  contextDocumentIds?: string[];
}

export interface AIQueryResponse {
  providerUsed: AIProviderId;
  modelName: string;
  answer: string;
  citations: CitationRef[];
  requiresHumanApproval: boolean;
  approvalDraftId?: string;
  latencyMs: number;
  governanceNotice: string;
}

export interface ProviderStatus {
  id: AIProviderId;
  displayName: string;
  modelName: string;
  configured: boolean;
  enabled: boolean;
  status: 'connected' | 'unconfigured' | 'disabled' | 'error';
  roleScope: string;
  requestCount: number;
  errorCount: number;
  lastError?: string;
  lastCheckedAt: string;
}

export interface GrantOpportunity {
  id: string;
  funder: string;
  programTitle: string;
  deadline: string;
  estimatedRange: string;
  priorityAlignment: string;
  eligibilitySummary: string;
  missingRequirements: string[];
  isTestRecord: true;
}

export interface ApprovalItem {
  id: string;
  category: 'grant_draft' | 'newsletter_draft' | 'social_post' | 'migrated_asset';
  title: string;
  summary: string;
  generatedBy: string;
  citations: string[];
  status: 'pending_review' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: string;
}

export interface EvaluationEntry {
  id: string;
  module: AIModuleId;
  provider: AIProviderId;
  modelName: string;
  promptSummary: string;
  accuracyRating: 1 | 2 | 3 | 4 | 5;
  sourceQualityRating: 1 | 2 | 3 | 4 | 5;
  reviewer: string;
  notes: string;
  createdAt: string;
}

export interface IntegrationRecord {
  id: string;
  name: string;
  category:
    | 'AI Orchestration'
    | 'Google Workspace'
    | 'Fundraising & Comms'
    | 'Analytics & Maps'
    | 'Storage & Database'
    | 'Security & Monitoring';
  status: 'connected' | 'disconnected' | 'pending_authorization' | 'disabled';
  enabled: boolean;
  health: 'healthy' | 'awaiting_credentials' | 'degraded' | 'disabled';
  permissionScope: string;
  rateLimitStatus: string;
  credentialExpiration: string;
  lastSyncAt: string | null;
  lastError: string | null;
  requiresOAuth: boolean;
  documentationNote: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorRole: UserRole;
  actorLabel: string;
  action: string;
  resource: string;
  outcome: 'allowed' | 'blocked' | 'queued_for_approval' | 'error';
  detail: string;
}

export interface MigratedAssetRecord {
  id: string;
  title: string;
  localPath: string;
  sourceUrl: string;
  attribution: string;
  usageScope: string;
  approvalStatus: 'approved_for_fund_use' | 'partnership_reference_only' | 'pending_review';
  duplicateOrNote: string;
}
