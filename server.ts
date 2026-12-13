import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express, type Request, type Response } from 'express';
import type {
  AIModuleId,
  AIProviderId,
  AIQueryRequest,
  AIQueryResponse,
} from './packages/shared-types/index.ts';
import {
  apiRateLimiter,
  getAuditLogs,
  isAdminRole,
  recordAuditEvent,
  redactSensitiveText,
  resolveRequestRole,
} from './packages/security/guardrails.ts';
import {
  addDocumentCorrection,
  ingestDocument,
  listDocumentCorrections,
  listDocumentsForRole,
  searchDocumentsForRole,
  TEST_GRANT_OPPORTUNITIES,
} from './services/document-intelligence/store.ts';
import { generateWithGemini } from './services/gemini/client.ts';
import { generateWithQwen } from './services/qwen/client.ts';
import {
  addEvaluation,
  createApprovalDraft,
  decideApproval,
  getProviderStatuses,
  listApprovals,
  listEvaluations,
  listIntegrations,
  MIGRATED_ASSETS,
  recordProviderUsage,
  setDefaultProvider,
  testIntegrationConnection,
  toggleIntegration,
  toggleProviderEnabled,
} from './packages/integrations/registry.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODULE_SYSTEM_DIRECTIVES: Record<AIModuleId, string> = {
  executive:
    'You are the Executive AI Assistant for the One Albuquerque Fund. Answer authorized organizational questions, prepare concise meeting briefs, and cite every supporting document ID and version. Maintain strict legal distinction between the independent nonprofit Fund and the City of Albuquerque.',
  knowledge:
    'You are the Organizational Knowledge Center assistant. Answer strictly from the provided approved documents, cite document versions, and explicitly warn if a referenced document is flagged outdated or conflicting.',
  grants:
    'You are the Grant Intelligence assistant. Compare grant requirements against verified organizational documents, highlight missing eligibility evidence, and produce a DRAFT proposal clearly marked for human review prior to submission.',
  impact:
    'You are the Impact Intelligence assistant. Summarize only verified program evidence from the context, separate verified facts from gaps, and explicitly list missing evidence. NEVER invent beneficiaries, dollar amounts, or outcomes.',
  fundraising:
    'You are the Fundraising Intelligence assistant. Provide aggregate strategy and campaign planning recommendations based only on authorized context. Never fabricate donor metrics and never initiate financial transactions.',
  communications:
    'You are the Communications Intelligence assistant. Draft newsletters, donor updates, or social posts grounded in verified organizational priorities. Every draft must be marked PENDING HUMAN APPROVAL before publication.',
};

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));
  app.use('/api', apiRateLimiter(90, 60_000));

  app.get('/api/health', (_req: Request, res: Response) => {
    const providers = getProviderStatuses();
    res.json({
      status: 'ok',
      service: 'one-albuquerque-ai-intelligence-center',
      timestamp: new Date().toISOString(),
      defaultProvider: providers.defaultProvider,
      providers: providers.providers.map((p) => ({
        id: p.id,
        status: p.status,
        modelName: p.modelName,
      })),
    });
  });

  app.get('/api/ai/providers', (_req: Request, res: Response) => {
    res.json(getProviderStatuses());
  });

  app.post('/api/ai/providers/config', (req: Request, res: Response) => {
    const role = resolveRequestRole(req);
    if (!isAdminRole(role)) {
      recordAuditEvent({
        actorRole: role,
        actorLabel: role,
        action: 'PROVIDER_CONFIG_DENIED',
        resource: 'ai-providers',
        outcome: 'blocked',
        detail: 'Non-admin role attempted to modify AI provider settings.',
      });
      res.status(403).json({ error: 'Super Admin role required to modify AI provider settings.' });
      return;
    }

    const { defaultProvider, toggleProvider } = req.body as {
      defaultProvider?: AIProviderId;
      toggleProvider?: { id: AIProviderId; enabled: boolean };
    };

    if (defaultProvider === 'gemini' || defaultProvider === 'qwen') {
      setDefaultProvider(defaultProvider);
    }
    if (
      toggleProvider &&
      (toggleProvider.id === 'gemini' || toggleProvider.id === 'qwen') &&
      typeof toggleProvider.enabled === 'boolean'
    ) {
      toggleProviderEnabled(toggleProvider.id, toggleProvider.enabled);
    }

    recordAuditEvent({
      actorRole: role,
      actorLabel: 'Super Admin',
      action: 'PROVIDER_CONFIG_UPDATED',
      resource: 'ai-providers',
      outcome: 'allowed',
      detail: 'Updated AI provider orchestration settings.',
    });

    res.json(getProviderStatuses());
  });

  app.post('/api/ai/query', async (req: Request, res: Response) => {
    const startedAt = Date.now();
    const role = resolveRequestRole(req);
    const body = req.body as Partial<AIQueryRequest>;

    const module: AIModuleId =
      body.module && body.module in MODULE_SYSTEM_DIRECTIVES
        ? body.module
        : 'executive';
    const provider: AIProviderId =
      body.provider === 'qwen' || body.provider === 'gemini'
        ? body.provider
        : getProviderStatuses().defaultProvider;
    const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';

    if (!rawPrompt || rawPrompt.length > 4000) {
      res.status(400).json({
        error: 'Prompt is required and must be 4,000 characters or fewer.',
      });
      return;
    }

    const providerState = getProviderStatuses().providers.find((p) => p.id === provider);
    if (!providerState?.enabled) {
      res.status(503).json({
        error: `Selected AI provider (${provider}) is currently disabled by an administrator.`,
      });
      return;
    }

    const sanitizedPrompt = redactSensitiveText(rawPrompt);
    const { documents, citations } = searchDocumentsForRole({
      role,
      query: sanitizedPrompt,
      contextDocumentIds: Array.isArray(body.contextDocumentIds)
        ? body.contextDocumentIds
        : undefined,
    });

    const contextBlock = documents
      .map(
        (doc) =>
          `[Document ID: ${doc.id} | Title: ${doc.title} | Version: ${doc.version} | Status: ${doc.status}${
            doc.conflictNote ? ` | Warning: ${doc.conflictNote}` : ''
          }]\n${doc.content}`
      )
      .join('\n\n---\n\n');

    const systemInstruction = `${MODULE_SYSTEM_DIRECTIVES[module]}

CRITICAL GROUNDING RULES:
1. Only assert facts present in the authorized documents below or explicitly labeled as test fixtures.
2. Never invent beneficiary counts, donor names, grant deadlines, or financial amounts.
3. Cite supporting documents inline using their Document IDs (e.g., [doc-mission-01]).
4. If the retrieved context does not contain enough verified data, clearly state what evidence is missing.`;

    const fullPrompt = `Authorized Role: ${role}
Module: ${module}

Authorized Knowledge Context:
${contextBlock || 'No matching documents available for this role.'}

User Request:
${sanitizedPrompt}`;

    try {
      const result =
        provider === 'qwen'
          ? await generateWithQwen({ systemInstruction, prompt: fullPrompt })
          : await generateWithGemini({ systemInstruction, prompt: fullPrompt });

      recordProviderUsage(provider);

      const requiresHumanApproval = module === 'grants' || module === 'communications';
      let approvalDraftId: string | undefined;

      if (requiresHumanApproval) {
        const draft = createApprovalDraft({
          category: module === 'grants' ? 'grant_draft' : 'newsletter_draft',
          title: `${module === 'grants' ? 'Grant Draft' : 'Communications Draft'}: ${sanitizedPrompt.slice(0, 64)}`,
          summary: result.text.slice(0, 400),
          generatedBy: `${result.modelName} (${module})`,
          citations: citations.map((c) => c.documentId),
        });
        approvalDraftId = draft.id;
      }

      recordAuditEvent({
        actorRole: role,
        actorLabel: role,
        action: `AI_QUERY_${module.toUpperCase()}`,
        resource: `provider:${provider}:${result.modelName}`,
        outcome: requiresHumanApproval ? 'queued_for_approval' : 'allowed',
        detail: `Processed ${module} query using ${citations.length} role-filtered citations.`,
      });

      const responsePayload: AIQueryResponse = {
        providerUsed: provider,
        modelName: result.modelName,
        answer: result.text,
        citations,
        requiresHumanApproval,
        approvalDraftId,
        latencyMs: Date.now() - startedAt,
        governanceNotice: requiresHumanApproval
          ? 'Generated as a draft and routed to the Human Approval Queue. No external submission or send occurred.'
          : 'Grounded in role-scoped organizational context with source provenance.',
      };

      res.json(responsePayload);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Upstream AI provider request failed.';
      recordProviderUsage(provider, message);
      recordAuditEvent({
        actorRole: role,
        actorLabel: role,
        action: `AI_QUERY_FAILED_${module.toUpperCase()}`,
        resource: `provider:${provider}`,
        outcome: 'error',
        detail: message,
      });
      res.status(503).json({
        error: message,
        provider,
        citations,
      });
    }
  });

  app.get('/api/knowledge/documents', (req: Request, res: Response) => {
    const role = resolveRequestRole(req);
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (query) {
      const result = searchDocumentsForRole({ role, query });
      res.json({
        documents: result.documents,
        citations: result.citations,
        corrections: listDocumentCorrections(),
      });
      return;
    }

    res.json({
      documents: listDocumentsForRole(role),
      corrections: listDocumentCorrections(),
    });
  });

  app.post('/api/knowledge/upload', (req: Request, res: Response) => {
    const role = resolveRequestRole(req);
    if (role === 'public_viewer') {
      res.status(403).json({ error: 'Public viewers cannot upload organizational documents.' });
      return;
    }

    const { title, filename, department, sensitivity, sizeBytes, content } = req.body as {
      title?: string;
      filename?: string;
      department?: string;
      sensitivity?: 'public' | 'internal' | 'restricted';
      sizeBytes?: number;
      content?: string;
    };

    const targetSensitivity = sensitivity || 'internal';
    if (targetSensitivity === 'restricted' && !isAdminRole(role)) {
      res.status(403).json({ error: 'Only Super Admin can classify a document as restricted.' });
      return;
    }

    const ingested = ingestDocument({
      title: title || '',
      filename: filename || '',
      department: department || 'Operations',
      sensitivity: targetSensitivity,
      sizeBytes: Number(sizeBytes || Buffer.byteLength(content || '', 'utf8')),
      content: content || '',
      uploadedBy: role,
    });

    if (!ingested.ok) {
      res.status(400).json({ error: ingested.error });
      return;
    }

    recordAuditEvent({
      actorRole: role,
      actorLabel: role,
      action: 'DOCUMENT_INGESTED',
      resource: ingested.document.id,
      outcome: 'allowed',
      detail: `Indexed "${ingested.document.title}" (${ingested.document.fileType})${
        ingested.duplicateOf ? ` — duplicate flagged against ${ingested.duplicateOf}` : ''
      }.`,
    });

    res.status(201).json(ingested);
  });

  app.post('/api/knowledge/corrections', (req: Request, res: Response) => {
    const role = resolveRequestRole(req);
    if (role === 'public_viewer') {
      res.status(403).json({ error: 'Staff authorization required to submit knowledge corrections.' });
      return;
    }
    const { documentId, note } = req.body as { documentId?: string; note?: string };
    if (!documentId || !note?.trim()) {
      res.status(400).json({ error: 'Document ID and correction note are required.' });
      return;
    }
    const created = addDocumentCorrection({
      documentId,
      submittedBy: role,
      note,
    });
    if (!created) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    recordAuditEvent({
      actorRole: role,
      actorLabel: role,
      action: 'KNOWLEDGE_CORRECTION_LOGGED',
      resource: documentId,
      outcome: 'allowed',
      detail: `Submitted knowledge feedback: ${note.slice(0, 120)}`,
    });
    res.status(201).json(created);
  });

  app.get('/api/grants', (_req: Request, res: Response) => {
    res.json({
      opportunities: TEST_GRANT_OPPORTUNITIES,
      notice: 'Fictional test opportunities for workflow prototyping. Confirm real grant cycles on onealbuquerquefund.org.',
    });
  });

  app.get('/api/approvals', (_req: Request, res: Response) => {
    res.json({ approvals: listApprovals() });
  });

  app.post('/api/approvals/:id/decide', (req: Request, res: Response) => {
    const approvalId = String(req.params.id);
    const role = resolveRequestRole(req);
    if (!isAdminRole(role) && role !== 'program_officer' && role !== 'communications_lead') {
      recordAuditEvent({
        actorRole: role,
        actorLabel: role,
        action: 'APPROVAL_DECISION_DENIED',
        resource: approvalId,
        outcome: 'blocked',
        detail: 'Role lacks approval authority.',
      });
      res.status(403).json({ error: 'Authorized reviewer role required to approve or reject drafts.' });
      return;
    }

    const { decision, reviewNote } = req.body as {
      decision?: 'approved' | 'rejected';
      reviewNote?: string;
    };
    if (decision !== 'approved' && decision !== 'rejected') {
      res.status(400).json({ error: 'Decision must be "approved" or "rejected".' });
      return;
    }

    const updated = decideApproval({
      id: approvalId,
      decision,
      reviewedBy: role,
      reviewNote,
    });
    if (!updated) {
      res.status(404).json({ error: 'Approval item not found.' });
      return;
    }

    recordAuditEvent({
      actorRole: role,
      actorLabel: role,
      action: `APPROVAL_${decision.toUpperCase()}`,
      resource: updated.id,
      outcome: 'allowed',
      detail: `${decision} "${updated.title}"`,
    });
    res.json(updated);
  });

  app.get('/api/evaluations', (_req: Request, res: Response) => {
    res.json({ evaluations: listEvaluations() });
  });

  app.post('/api/evaluations', (req: Request, res: Response) => {
    const role = resolveRequestRole(req);
    if (role === 'public_viewer') {
      res.status(403).json({ error: 'Staff authorization required to record model evaluations.' });
      return;
    }
    const {
      module,
      provider,
      modelName,
      promptSummary,
      accuracyRating,
      sourceQualityRating,
      notes,
    } = req.body as {
      module?: AIModuleId;
      provider?: AIProviderId;
      modelName?: string;
      promptSummary?: string;
      accuracyRating?: 1 | 2 | 3 | 4 | 5;
      sourceQualityRating?: 1 | 2 | 3 | 4 | 5;
      notes?: string;
    };

    if (!promptSummary?.trim() || !accuracyRating || !sourceQualityRating) {
      res.status(400).json({ error: 'Prompt summary and ratings (1-5) are required.' });
      return;
    }

    const entry = addEvaluation({
      module: module || 'executive',
      provider: provider || 'gemini',
      modelName: modelName || 'gemini-4-hydrogen',
      promptSummary: redactSensitiveText(promptSummary.trim()),
      accuracyRating,
      sourceQualityRating,
      reviewer: role,
      notes: redactSensitiveText((notes || '').trim()),
    });

    recordAuditEvent({
      actorRole: role,
      actorLabel: role,
      action: 'AI_EVALUATION_RECORDED',
      resource: entry.id,
      outcome: 'allowed',
      detail: `Evaluated ${entry.modelName} (${entry.accuracyRating}/5 accuracy, ${entry.sourceQualityRating}/5 provenance).`,
    });

    res.status(201).json(entry);
  });

  app.get('/api/integrations', (_req: Request, res: Response) => {
    res.json({ integrations: listIntegrations() });
  });

  app.post('/api/integrations/:id/toggle', (req: Request, res: Response) => {
    const integrationId = String(req.params.id);
    const role = resolveRequestRole(req);
    if (!isAdminRole(role)) {
      res.status(403).json({ error: 'Super Admin role required to enable or disable integrations.' });
      return;
    }
    const { enabled } = req.body as { enabled?: boolean };
    if (typeof enabled !== 'boolean') {
      res.status(400).json({ error: 'Boolean "enabled" field is required.' });
      return;
    }
    const updated = toggleIntegration(integrationId, enabled);
    if (!updated) {
      res.status(404).json({ error: 'Integration not found.' });
      return;
    }
    recordAuditEvent({
      actorRole: role,
      actorLabel: 'Super Admin',
      action: enabled ? 'INTEGRATION_ENABLED' : 'INTEGRATION_DISABLED',
      resource: updated.id,
      outcome: 'allowed',
      detail: `${enabled ? 'Enabled' : 'Disabled'} integration "${updated.name}".`,
    });
    res.json(updated);
  });

  app.post('/api/integrations/:id/test', (req: Request, res: Response) => {
    const integrationId = String(req.params.id);
    const role = resolveRequestRole(req);
    if (!isAdminRole(role)) {
      res.status(403).json({ error: 'Super Admin role required to test integration connections.' });
      return;
    }
    const result = testIntegrationConnection(integrationId);
    recordAuditEvent({
      actorRole: role,
      actorLabel: 'Super Admin',
      action: 'INTEGRATION_TESTED',
      resource: integrationId,
      outcome: result.ok ? 'allowed' : 'error',
      detail: result.message,
    });
    res.json(result);
  });

  app.get('/api/audit', (req: Request, res: Response) => {
    const role = resolveRequestRole(req);
    if (!isAdminRole(role) && role !== 'staff_analyst') {
      res.status(403).json({ error: 'Authorized staff role required to view audit logs.' });
      return;
    }
    res.json({ logs: getAuditLogs() });
  });

  app.get('/api/assets/migrated', (_req: Request, res: Response) => {
    res.json({ assets: MIGRATED_ASSETS });
  });

  return app;
}

async function startServer() {
  const app = createApiApp();
  const port = Number(process.env.PORT || 3000);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`One Albuquerque AI Intelligence Center running on http://0.0.0.0:${port}`);
  });
}

if (!process.env.VITEST) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
