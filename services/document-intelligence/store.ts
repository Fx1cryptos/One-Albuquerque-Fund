import crypto from 'node:crypto';
import type {
  CitationRef,
  DocumentCorrection,
  GrantOpportunity,
  KnowledgeDocument,
  UserRole,
} from '../../packages/shared-types/index.ts';
import {
  canAccessSensitivity,
  validateUploadMetadata,
} from '../../packages/security/guardrails.ts';

const documentsStore: KnowledgeDocument[] = [
  {
    id: 'doc-mission-01',
    title: '[TEST] One Albuquerque Fund Governance & Mission Charter',
    department: 'Executive & Governance',
    fileType: 'PDF',
    version: 'v2.1 (Test Fixture)',
    sourceRef: 'https://onealbuquerquefund.org/ (Public Reference)',
    sensitivity: 'public',
    status: 'approved',
    uploadedBy: 'Authorized Staff Reviewer',
    updatedAt: '2026-11-10',
    checksumSha256: 'e3b0c44298fc1c149afbf4c8996fb924',
    sizeBytes: 184320,
    content:
      'One Albuquerque Fund connects community members, businesses, and nonprofit organizations to support Albuquerque across six public priority areas: youth opportunity, housing and homelessness, minority business support, workforce development, public safety, and access to healthcare. Governance policy requires preserving clear legal and operational separation between the independent Fund and the City of Albuquerque. Official public site remains onealbuquerquefund.org.',
  },
  {
    id: 'doc-grants-02',
    title: '[TEST] 2026 Grantmaking Eligibility & Review Protocol',
    department: 'Grants & Programs',
    fileType: 'DOCX',
    version: 'v1.4 (Test Fixture)',
    sourceRef: 'Digital Hub / Grants / Guidelines (Sandbox)',
    sensitivity: 'internal',
    status: 'approved',
    uploadedBy: 'Grants Operations Lead',
    updatedAt: '2026-11-28',
    checksumSha256: '8f434346648f6b96df89dda901c5176b',
    sizeBytes: 94210,
    content:
      'Configurable grant lifecycle spans Draft, Submitted, Eligibility Review, Under Review, Additional Information Requested, Approved or Declined, Awarded, Active, and Completed. AI tools may summarize attachments and flag missing eligibility criteria, but human committee members exclusively issue funding decisions after conflict-of-interest declarations are recorded.',
  },
  {
    id: 'doc-impact-03',
    title: '[TEST] Community Housing & Workforce Program Evidence Matrix',
    department: 'Impact & Evaluation',
    fileType: 'XLSX',
    version: 'v1.0 (Test Fixture)',
    sourceRef: 'Digital Hub / Reporting / Sandbox Dataset',
    sensitivity: 'internal',
    status: 'conflict_flagged',
    conflictNote:
      'Fictional test ledger flags missing Q4 third-party partner attestation for Workforce Cohort B; do not cite unverified totals publicly.',
    uploadedBy: 'Impact Analyst',
    updatedAt: '2026-12-01',
    checksumSha256: '2c26b46b68ffc68ff99b453c1d304134',
    sizeBytes: 61440,
    content:
      'FICTIONAL SANDBOX DATA FOR TESTING ONLY: 14 regional nonprofit partners submitted quarterly milestone templates; 11 completed verified intake logs and 3 are pending supervisor sign-off. Missing evidence: Workforce Cohort B employer retention confirmation and Housing Pilot utility-assistance ledger reconciliation.',
  },
  {
    id: 'doc-fundraising-04',
    title: '[TEST] GivingTuesday & Annual Campaign Strategy Memo',
    department: 'Fundraising & Communications',
    fileType: 'PDF',
    version: 'v1.2 (Test Fixture)',
    sourceRef: 'Digital Hub / Campaigns / GivingTuesday',
    sensitivity: 'internal',
    status: 'approved',
    uploadedBy: 'Development Team',
    updatedAt: '2026-11-22',
    checksumSha256: '4b227777d4dd1fc61c6f884f48641d02',
    sizeBytes: 128000,
    content:
      'FICTIONAL SANDBOX CAMPAIGN SUMMARY: GivingTuesday ("Give Where You Live") emphasizes transparent donor stewardship, employer matching awareness, and consent-compliant Mailchimp audience segmentation. All bulk emails and payment workflows require explicit human authorization and server-verified Stripe webhooks.',
  },
  {
    id: 'doc-legacy-05',
    title: '[TEST] 2024 Legacy Sponsorship Deck (Superseded)',
    department: 'Partnerships',
    fileType: 'PDF',
    version: 'v0.9 (Archived Test)',
    sourceRef: 'Migrated Archive / 2024',
    sensitivity: 'public',
    status: 'outdated',
    conflictNote:
      'Marked outdated: event dates and sponsorship tiers reflect a superseded 2024 cycle and should not be reused without staff update.',
    uploadedBy: 'Content Migration Bot',
    updatedAt: '2024-10-15',
    checksumSha256: 'ef2d127de37b942baad06145e54b0c61',
    sizeBytes: 245760,
    content:
      'Superseded 2024 sponsorship overview preserved solely for historical reference. Dates and pricing tiers are outdated and require staff review prior to reuse.',
  },
  {
    id: 'doc-restricted-06',
    title: '[TEST] Restricted Executive Audit & Risk Register',
    department: 'Security & Compliance',
    fileType: 'CSV',
    version: 'v3.0 (Restricted Test)',
    sourceRef: 'Digital Hub / Security / Audit Register',
    sensitivity: 'restricted',
    status: 'approved',
    uploadedBy: 'Super Admin',
    updatedAt: '2026-12-05',
    checksumSha256: 'e7f6c011776e8db7cd330b54174fd76f',
    sizeBytes: 42100,
    content:
      'Restricted compliance summary: Semgrep, Trivy, and Gitleaks baseline scans required on pull requests. Stripe live keys and production CRM exports remain strictly isolated from AI context windows.',
  },
];

const correctionsStore: DocumentCorrection[] = [
  {
    id: 'corr-001',
    documentId: 'doc-legacy-05',
    submittedBy: 'Communications Lead',
    note: 'Confirmed 2024 sponsorship deck is superseded; exclude from active donor drafts.',
    status: 'resolved',
    createdAt: '2026-12-02T14:20:00Z',
  },
];

export const TEST_GRANT_OPPORTUNITIES: GrantOpportunity[] = [
  {
    id: 'grant-opp-01',
    funder: '[TEST] Southwest Civic Resilience Foundation',
    programTitle: 'Albuquerque Youth & Workforce Pathways Grant',
    deadline: '2027-02-15 (Test Date)',
    estimatedRange: '$50,000 – $125,000 (Test Range)',
    priorityAlignment: 'Youth Opportunity · Workforce Development',
    eligibilitySummary:
      '501(c)(3) nonprofit organizations serving Bernalillo County youth ages 14–24 with measurable career mentorship and employer partnerships.',
    missingRequirements: [
      'Signed FY2026 board conflict-of-interest attestation',
      'Verified Workforce Cohort B employer retention evidence',
    ],
    isTestRecord: true,
  },
  {
    id: 'grant-opp-02',
    funder: '[TEST] Rio Grande Housing Collaborative',
    programTitle: 'Community Housing Stabilization & Wrap-Around Support',
    deadline: '2027-03-30 (Test Date)',
    estimatedRange: '$75,000 – $200,000 (Test Range)',
    priorityAlignment: 'Housing & Homelessness',
    eligibilitySummary:
      'Independent community foundations and housing nonprofits coordinating shelter diversion and rapid stabilization.',
    missingRequirements: [
      'Updated Housing Pilot utility-assistance reconciliation schedule',
      'Separate entity governance memo distinguishing Fund from municipal programs',
    ],
    isTestRecord: true,
  },
  {
    id: 'grant-opp-03',
    funder: '[TEST] Desert Enterprise Equity Fund',
    programTitle: 'Minority Small Business Technical Assistance Accelerator',
    deadline: '2027-04-20 (Test Date)',
    estimatedRange: '$35,000 – $90,000 (Test Range)',
    priorityAlignment: 'Minority Business Support · Access to Healthcare',
    eligibilitySummary:
      'Capacity-building grants for technical assistance, bilingual workshops, and small-business resource navigation.',
    missingRequirements: [
      'Approved bilingual curriculum outline from partner organizations',
    ],
    isTestRecord: true,
  },
];

export function listDocumentsForRole(role: UserRole): KnowledgeDocument[] {
  return documentsStore.filter((doc) => canAccessSensitivity(role, doc.sensitivity));
}

export function searchDocumentsForRole(params: {
  role: UserRole;
  query: string;
  contextDocumentIds?: string[];
}): { documents: KnowledgeDocument[]; citations: CitationRef[] } {
  const accessible = listDocumentsForRole(params.role);
  const queryTerms = params.query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 2);

  const scored = accessible
    .map((doc) => {
      const haystack = `${doc.title} ${doc.department} ${doc.content}`.toLowerCase();
      let score = 0;
      if (params.contextDocumentIds?.includes(doc.id)) {
        score += 10;
      }
      for (const term of queryTerms) {
        if (haystack.includes(term)) {
          score += 2;
        }
      }
      if (doc.status === 'approved') score += 1;
      return { doc, score };
    })
    .sort((a, b) => b.score - a.score);

  const topDocs = scored.slice(0, 4).map((entry) => entry.doc);
  const citations: CitationRef[] = topDocs.map((doc) => ({
    documentId: doc.id,
    title: doc.title,
    version: doc.version,
    sourceRef: doc.sourceRef,
    excerpt: doc.content.slice(0, 220) + (doc.content.length > 220 ? '…' : ''),
  }));

  return { documents: topDocs, citations };
}

export function ingestDocument(params: {
  title: string;
  filename: string;
  department: string;
  sensitivity: KnowledgeDocument['sensitivity'];
  sizeBytes: number;
  content: string;
  uploadedBy: string;
}): { ok: true; document: KnowledgeDocument; duplicateOf?: string } | { ok: false; error: string } {
  const validation = validateUploadMetadata(params.filename, params.sizeBytes, params.content);
  if (!validation.valid || !validation.extension || !validation.checksumSha256) {
    return { ok: false, error: validation.error || 'Document validation failed.' };
  }

  const duplicate = documentsStore.find(
    (doc) => doc.checksumSha256 === validation.checksumSha256
  );

  const newDoc: KnowledgeDocument = {
    id: `doc-${crypto.randomUUID().slice(0, 8)}`,
    title: params.title.trim() || params.filename,
    department: params.department.trim() || 'General Operations',
    fileType: validation.extension as KnowledgeDocument['fileType'],
    version: duplicate ? 'v1.1 (Duplicate Flagged)' : 'v1.0 (Pending Review)',
    sourceRef: `Uploaded File: ${params.filename}`,
    sensitivity: params.sensitivity,
    status: duplicate ? 'conflict_flagged' : 'pending_review',
    conflictNote: duplicate
      ? `Matches SHA-256 checksum of existing document "${duplicate.title}". Review before indexing.`
      : undefined,
    uploadedBy: params.uploadedBy,
    updatedAt: new Date().toISOString().slice(0, 10),
    checksumSha256: validation.checksumSha256,
    sizeBytes: params.sizeBytes,
    content: params.content.trim(),
  };

  documentsStore.unshift(newDoc);
  return {
    ok: true,
    document: newDoc,
    duplicateOf: duplicate?.id,
  };
}

export function addDocumentCorrection(params: {
  documentId: string;
  submittedBy: string;
  note: string;
}): DocumentCorrection | null {
  const doc = documentsStore.find((d) => d.id === params.documentId);
  if (!doc) return null;

  const correction: DocumentCorrection = {
    id: `corr-${crypto.randomUUID().slice(0, 6)}`,
    documentId: params.documentId,
    submittedBy: params.submittedBy,
    note: params.note.trim(),
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  correctionsStore.unshift(correction);
  return correction;
}

export function listDocumentCorrections(): DocumentCorrection[] {
  return [...correctionsStore];
}
