import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type {
  AuditLogEntry,
  SensitivityLevel,
  UserRole,
} from '../shared-types/index.ts';

const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  '.pdf',
  '.docx',
  '.csv',
  '.xlsx',
  '.txt',
  '.md',
]);

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB cap for prototype ingestion

const ROLE_PERMISSIONS: Record<UserRole, SensitivityLevel[]> = {
  public_viewer: ['public'],
  staff_analyst: ['public', 'internal'],
  program_officer: ['public', 'internal'],
  communications_lead: ['public', 'internal'],
  super_admin: ['public', 'internal', 'restricted'],
};

const ROLE_ADMIN_CAPABILITY: Record<UserRole, boolean> = {
  public_viewer: false,
  staff_analyst: false,
  program_officer: false,
  communications_lead: false,
  super_admin: true,
};

const auditLogStore: AuditLogEntry[] = [
  {
    id: 'aud-init-001',
    timestamp: new Date().toISOString(),
    actorRole: 'super_admin',
    actorLabel: 'System Bootstrap',
    action: 'POLICY_INITIALIZED',
    resource: 'ai-intelligence-guardrails',
    outcome: 'allowed',
    detail:
      'Initialized least-privilege RBAC boundaries, PII scrubber, and human-approval gates (prototype sandbox).',
  },
];

export function canAccessSensitivity(role: UserRole, level: SensitivityLevel): boolean {
  return ROLE_PERMISSIONS[role]?.includes(level) ?? false;
}

export function isAdminRole(role: UserRole): boolean {
  return ROLE_ADMIN_CAPABILITY[role] === true;
}

export function resolveRequestRole(req: Request): UserRole {
  const headerRole = req.header('x-hub-role') || (req.body && typeof req.body.role === 'string' ? req.body.role : '');
  const validRoles: UserRole[] = [
    'public_viewer',
    'staff_analyst',
    'program_officer',
    'communications_lead',
    'super_admin',
  ];
  if (validRoles.includes(headerRole as UserRole)) {
    return headerRole as UserRole;
  }
  return 'staff_analyst';
}

export function redactSensitiveText(input: string): string {
  return input
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]')
    .replace(/\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g, '[REDACTED_SSN]')
    .replace(/\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, '[REDACTED_PHONE]')
    .replace(/\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13})\b/g, '[REDACTED_CARD]');
}

export function validateUploadMetadata(filename: string, sizeBytes: number, content: string): {
  valid: boolean;
  error?: string;
  extension?: string;
  checksumSha256?: string;
} {
  const trimmed = filename.trim();
  if (!trimmed || trimmed.includes('..') || trimmed.includes('/') || trimmed.includes('\\')) {
    return { valid: false, error: 'Invalid filename: path traversal characters are not permitted.' };
  }
  const dotIdx = trimmed.lastIndexOf('.');
  const ext = dotIdx >= 0 ? trimmed.slice(dotIdx).toLowerCase() : '';
  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: `Unsupported file type (${ext || 'none'}). Allowed: PDF, DOCX, CSV, XLSX, TXT, MD.`,
    };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: 'File size must be between 1 byte and 10 MB.',
    };
  }
  if (!content.trim()) {
    return { valid: false, error: 'Extracted document text cannot be empty.' };
  }
  const checksumSha256 = crypto.createHash('sha256').update(content).digest('hex');
  return { valid: true, extension: ext.slice(1).toUpperCase(), checksumSha256 };
}

export function recordAuditEvent(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
  const fullEntry: AuditLogEntry = {
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    ...entry,
    detail: redactSensitiveText(entry.detail),
  };
  auditLogStore.unshift(fullEntry);
  if (auditLogStore.length > 200) {
    auditLogStore.length = 200;
  }
  return fullEntry;
}

export function getAuditLogs(): AuditLogEntry[] {
  return [...auditLogStore];
}

// Simple in-memory sliding-window rate limiter for prototype API protection
const requestBuckets = new Map<string, { count: number; resetAt: number }>();

export function apiRateLimiter(maxRequests = 60, windowMs = 60_000) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || 'local-client';
    const now = Date.now();
    const bucket = requestBuckets.get(key);

    if (!bucket || now > bucket.resetAt) {
      requestBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (bucket.count >= maxRequests) {
      res.status(429).json({
        error: 'Rate limit exceeded. Please wait briefly before retrying.',
      });
      return;
    }

    bucket.count += 1;
    next();
  };
}

export function validateSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
