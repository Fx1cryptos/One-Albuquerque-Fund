import { describe, expect, it } from 'vitest';
import {
  canAccessSensitivity,
  isAdminRole,
  redactSensitiveText,
  validateUploadMetadata,
} from '../packages/security/guardrails.ts';
import {
  ingestDocument,
  listDocumentsForRole,
  searchDocumentsForRole,
} from '../services/document-intelligence/store.ts';
import { createApiApp } from '../server.ts';

describe('Security Guardrails & RBAC', () => {
  it('enforces least-privilege sensitivity access per role', () => {
    expect(canAccessSensitivity('public_viewer', 'public')).toBe(true);
    expect(canAccessSensitivity('public_viewer', 'internal')).toBe(false);
    expect(canAccessSensitivity('public_viewer', 'restricted')).toBe(false);

    expect(canAccessSensitivity('staff_analyst', 'internal')).toBe(true);
    expect(canAccessSensitivity('staff_analyst', 'restricted')).toBe(false);

    expect(canAccessSensitivity('super_admin', 'restricted')).toBe(true);
    expect(isAdminRole('super_admin')).toBe(true);
    expect(isAdminRole('staff_analyst')).toBe(false);
  });

  it('redacts emails, phone numbers, SSNs, and card numbers before logging or AI dispatch', () => {
    const raw = 'Donor john.doe@example.org called 505-555-0199 with SSN 123-45-6789';
    const cleaned = redactSensitiveText(raw);
    expect(cleaned).not.toContain('john.doe@example.org');
    expect(cleaned).not.toContain('505-555-0199');
    expect(cleaned).not.toContain('123-45-6789');
    expect(cleaned).toContain('[REDACTED_EMAIL]');
  });

  it('blocks path traversal and unsupported file extensions during document upload', () => {
    const badPath = validateUploadMetadata('../secrets.pdf', 500, 'sample');
    expect(badPath.valid).toBe(false);

    const badExt = validateUploadMetadata('payload.exe', 500, 'sample');
    expect(badExt.valid).toBe(false);

    const valid = validateUploadMetadata('annual-report.pdf', 1024, 'Verified content');
    expect(valid.valid).toBe(true);
    expect(valid.extension).toBe('PDF');
    expect(valid.checksumSha256).toBeTruthy();
  });
});

describe('Document Intelligence & RAG Scoping', () => {
  it('excludes restricted documents from non-admin retrieval', () => {
    const publicDocs = listDocumentsForRole('public_viewer');
    expect(publicDocs.every((d) => d.sensitivity === 'public')).toBe(true);

    const adminDocs = listDocumentsForRole('super_admin');
    expect(adminDocs.some((d) => d.sensitivity === 'restricted')).toBe(true);

    const search = searchDocumentsForRole({
      role: 'public_viewer',
      query: 'Semgrep Stripe live keys audit',
    });
    expect(search.documents.some((d) => d.sensitivity === 'restricted')).toBe(false);
  });

  it('flags duplicate checksums upon document ingestion', () => {
    const uniqueText = `Albuquerque housing stability check ${Date.now()}`;
    const first = ingestDocument({
      title: 'Test Housing Memo A',
      filename: 'housing-a.txt',
      department: 'Programs',
      sensitivity: 'internal',
      sizeBytes: uniqueText.length,
      content: uniqueText,
      uploadedBy: 'staff_analyst',
    });
    expect(first.ok).toBe(true);

    const second = ingestDocument({
      title: 'Test Housing Memo B',
      filename: 'housing-b.txt',
      department: 'Programs',
      sensitivity: 'internal',
      sizeBytes: uniqueText.length,
      content: uniqueText,
      uploadedBy: 'staff_analyst',
    });
    expect(second.ok).toBe(true);
    if (second.ok) {
      expect(second.duplicateOf).toBeTruthy();
      expect(second.document.status).toBe('conflict_flagged');
    }
  });
});

describe('Express API Integration Checks', () => {
  it('serves health, integrations, and enforces 403 on non-admin mutations', async () => {
    const app = createApiApp();
    const server = app.listen(0);
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const healthRes = await fetch(`${baseUrl}/api/health`);
      expect(healthRes.status).toBe(200);
      const healthJson = await healthRes.json();
      expect(healthJson.status).toBe('ok');

      const deniedToggle = await fetch(`${baseUrl}/api/integrations/mailchimp/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-hub-role': 'staff_analyst',
        },
        body: JSON.stringify({ enabled: true }),
      });
      expect(deniedToggle.status).toBe(403);

      const allowedToggle = await fetch(`${baseUrl}/api/integrations/mailchimp/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-hub-role': 'super_admin',
        },
        body: JSON.stringify({ enabled: false }),
      });
      expect(allowedToggle.status).toBe(200);

      const assetsRes = await fetch(`${baseUrl}/api/assets/migrated`);
      expect(assetsRes.status).toBe(200);
      const assetsJson = await assetsRes.json();
      expect(assetsJson.assets.length).toBe(4);
    } finally {
      server.close();
    }
  });
});
