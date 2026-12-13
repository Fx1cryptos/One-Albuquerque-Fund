import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Check,
  Database,
  Image as ImageIcon,
  Plug,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import type {
  ApprovalItem,
  AuditLogEntry,
  EvaluationEntry,
  IntegrationRecord,
  MigratedAssetRecord,
  ProviderStatus,
  UserRole,
} from '../shared-types/index';

interface OperationsAdminPanelProps {
  role: UserRole;
  providers: ProviderStatus[];
  onProvidersUpdated: () => void;
}

type AdminSectionTab = 'integrations' | 'providers' | 'approvals' | 'analytics_assets' | 'audit';

export function OperationsAdminPanel({
  role,
  providers,
  onProvidersUpdated,
}: OperationsAdminPanelProps) {
  const [section, setSection] = useState<AdminSectionTab>('integrations');
  const [integrations, setIntegrations] = useState<IntegrationRecord[]>([]);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationEntry[]>([]);
  const [assets, setAssets] = useState<MigratedAssetRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [actionBanner, setActionBanner] = useState<{ ok: boolean; msg: string } | null>(null);

  // New evaluation form state
  const [evalPrompt, setEvalPrompt] = useState('');
  const [evalAccuracy, setEvalAccuracy] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [evalSourceQuality, setEvalSourceQuality] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [evalNotes, setEvalNotes] = useState('');

  async function loadAllAdminData() {
    const [intRes, apprRes, evalRes, assetRes, auditRes] = await Promise.all([
      fetch('/api/integrations'),
      fetch('/api/approvals'),
      fetch('/api/evaluations'),
      fetch('/api/assets/migrated'),
      fetch('/api/audit', { headers: { 'x-hub-role': role } }),
    ]);

    if (intRes.ok) setIntegrations((await intRes.json()).integrations || []);
    if (apprRes.ok) setApprovals((await apprRes.json()).approvals || []);
    if (evalRes.ok) setEvaluations((await evalRes.json()).evaluations || []);
    if (assetRes.ok) setAssets((await assetRes.json()).assets || []);
    if (auditRes.ok) {
      setAuditLogs((await auditRes.json()).logs || []);
    } else {
      setAuditLogs([]);
    }
  }

  useEffect(() => {
    loadAllAdminData();
  }, [role]);

  async function handleToggleIntegration(id: string, enabled: boolean) {
    setActionBanner(null);
    const res = await fetch(`/api/integrations/${id}/toggle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-role': role,
      },
      body: JSON.stringify({ enabled }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionBanner({ ok: false, msg: data.error || 'Permission denied.' });
      return;
    }
    setActionBanner({
      ok: true,
      msg: `${data.name} ${enabled ? 'enabled' : 'disabled'}.`,
    });
    await loadAllAdminData();
  }

  async function handleTestIntegration(id: string) {
    setActionBanner(null);
    const res = await fetch(`/api/integrations/${id}/test`, {
      method: 'POST',
      headers: { 'x-hub-role': role },
    });
    const data = await res.json();
    if (res.status === 403) {
      setActionBanner({ ok: false, msg: data.error });
      return;
    }
    setActionBanner({ ok: Boolean(data.ok), msg: data.message });
    await loadAllAdminData();
  }

  async function handleDecision(id: string, decision: 'approved' | 'rejected') {
    setActionBanner(null);
    const res = await fetch(`/api/approvals/${id}/decide`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-role': role,
      },
      body: JSON.stringify({ decision }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionBanner({ ok: false, msg: data.error || 'Approval update denied.' });
      return;
    }
    setActionBanner({ ok: true, msg: `Draft "${data.title}" marked ${decision}.` });
    await loadAllAdminData();
  }

  async function handleProviderUpdate(payload: {
    defaultProvider?: 'gemini' | 'qwen';
    toggleProvider?: { id: 'gemini' | 'qwen'; enabled: boolean };
  }) {
    setActionBanner(null);
    const res = await fetch('/api/ai/providers/config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-role': role,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionBanner({ ok: false, msg: data.error || 'Super Admin role required.' });
      return;
    }
    setActionBanner({ ok: true, msg: 'Updated AI provider configuration.' });
    onProvidersUpdated();
    await loadAllAdminData();
  }

  async function handleAddEvaluation(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/evaluations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hub-role': role,
      },
      body: JSON.stringify({
        module: 'executive',
        provider: 'gemini',
        modelName: 'gemini-4-hydrogen',
        promptSummary: evalPrompt,
        accuracyRating: evalAccuracy,
        sourceQualityRating: evalSourceQuality,
        notes: evalNotes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionBanner({ ok: false, msg: data.error || 'Could not record evaluation.' });
      return;
    }
    setEvalPrompt('');
    setEvalNotes('');
    setActionBanner({ ok: true, msg: 'Recorded staff evaluation entry.' });
    await loadAllAdminData();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#1D4ED8]">
              Super Admin &amp; Digital Operations Center
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-slate-900">
              Integrations, AI governance, approvals &amp; security audit
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Admin mutations require <span className="font-mono text-slate-900">super_admin</span>{' '}
              role. Switch role in the workspace bar above to test server-side RBAC enforcement.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'integrations', label: 'Integration Center' },
                { id: 'providers', label: 'AI Providers & Eval' },
                { id: 'approvals', label: `Approvals (${approvals.filter((a) => a.status === 'pending_review').length})` },
                { id: 'analytics_assets', label: 'GA4 & Migrated Assets' },
                { id: 'audit', label: 'Security & Audit Logs' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  section === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {actionBanner && (
          <div
            className={`mt-4 p-3.5 rounded-md border text-xs ${
              actionBanner.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {actionBanner.msg}
          </div>
        )}
      </div>

      {/* Integration Management Center */}
      {section === 'integrations' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Plug className="w-4 h-4 text-[#1D4ED8]" />
              <h3 className="text-base font-semibold text-slate-900">
                Centralized Integration Registry
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500">
              Official APIs &amp; OAuth only · Secrets kept server-side
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {integrations.map((item) => (
              <div
                key={item.id}
                className="p-5 lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-4 space-y-1">
                  <p className="text-xs font-mono text-slate-500">{item.category}</p>
                  <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-600">{item.documentationNote}</p>
                </div>

                <div className="lg:col-span-5 space-y-1 text-xs">
                  <p>
                    <span className="font-mono text-slate-500">Status:</span>{' '}
                    <span
                      className={`font-semibold ${
                        item.status === 'connected'
                          ? 'text-emerald-700'
                          : item.status === 'pending_authorization'
                          ? 'text-amber-700'
                          : 'text-slate-700'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>{' '}
                    · <span className="text-slate-600">Health: {item.health}</span>
                  </p>
                  <p className="text-slate-600">
                    <span className="font-mono text-slate-500">Scope:</span> {item.permissionScope}
                  </p>
                  <p className="text-slate-600">
                    <span className="font-mono text-slate-500">Rate Limit:</span>{' '}
                    {item.rateLimitStatus} · {item.credentialExpiration}
                  </p>
                  {item.lastError && (
                    <p className="text-amber-800">Note: {item.lastError}</p>
                  )}
                </div>

                <div className="lg:col-span-3 flex flex-wrap lg:justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleTestIntegration(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded hover:bg-slate-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Test</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleIntegration(item.id, !item.enabled)}
                    className={`px-3 py-1.5 text-xs font-medium rounded border ${
                      item.enabled
                        ? 'border-slate-300 text-slate-700 hover:bg-slate-50'
                        : 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                    }`}
                  >
                    {item.enabled ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Providers & Evaluation */}
      {section === 'providers' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {providers.map((p) => (
              <div key={p.id} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-[#1D4ED8]">{p.modelName}</p>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-slate-900">
                      {p.displayName}
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      p.status === 'connected' ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{p.roleScope}</p>
                <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-slate-50 p-3 rounded border border-slate-200 tabular-nums">
                  <div>Requests: {p.requestCount}</div>
                  <div>Errors: {p.errorCount}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleProviderUpdate({ defaultProvider: p.id })}
                    className="px-3 py-1.5 text-xs font-medium bg-[#0B1D3A] text-white rounded hover:bg-slate-800"
                  >
                    Set as Default
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleProviderUpdate({ toggleProvider: { id: p.id, enabled: !p.enabled } })
                    }
                    className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded hover:bg-slate-50"
                  >
                    {p.enabled ? 'Disable Provider' : 'Enable Provider'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Module 07: AI Training & Evaluation */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <h3 className="font-serif text-lg font-semibold text-slate-900">
                Module 07 · AI Training &amp; Evaluation
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Log staff accuracy ratings, source provenance scores, and model version feedback.
              </p>

              <form onSubmit={handleAddEvaluation} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={evalPrompt}
                  onChange={(e) => setEvalPrompt(e.target.value)}
                  placeholder="Evaluated question or task summary..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono text-slate-500 mb-1">
                      Accuracy (1–5)
                    </label>
                    <select
                      value={evalAccuracy}
                      onChange={(e) => setEvalAccuracy(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-500 mb-1">
                      Source Quality (1–5)
                    </label>
                    <select
                      value={evalSourceQuality}
                      onChange={(e) =>
                        setEvalSourceQuality(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
                      }
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={evalNotes}
                  onChange={(e) => setEvalNotes(e.target.value)}
                  placeholder="Verification notes or correction details..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium bg-[#1D4ED8] text-white rounded-md hover:bg-blue-800"
                >
                  Record Evaluation
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-md">
              {evaluations.map((ev) => (
                <div key={ev.id} className="p-4 space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500 tabular-nums">
                    <span>
                      {ev.modelName} · {ev.module} · {ev.reviewer}
                    </span>
                    <span>
                      Accuracy {ev.accuracyRating}/5 · Sources {ev.sourceQualityRating}/5
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">{ev.promptSummary}</p>
                  <p className="text-xs text-slate-600">{ev.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Human Approval Queue */}
      {section === 'approvals' && (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          <div className="p-6">
            <h3 className="text-base font-semibold text-slate-900">
              Human Approval Workflow Queue
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              AI drafts for grants, newsletters, and social posts never submit or publish
              autonomously.
            </p>
          </div>
          {approvals.map((item) => (
            <div
              key={item.id}
              className="p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-3xl">
                <p className="text-xs font-mono text-slate-500">
                  {item.category} · {item.generatedBy} · Status:{' '}
                  <span className="font-semibold text-slate-900">{item.status}</span>
                </p>
                <p className="font-serif text-lg font-semibold text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                <p className="text-xs font-mono text-[#1D4ED8]">
                  Citations: {item.citations.join(', ') || 'None'}
                </p>
              </div>
              {item.status === 'pending_review' && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDecision(item.id, 'approved')}
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium bg-emerald-700 text-white rounded hover:bg-emerald-800"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(item.id, 'rejected')}
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium border border-red-300 text-red-700 rounded hover:bg-red-50"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* GA4 & Migrated Assets */}
      {section === 'analytics_assets' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="text-base font-semibold text-slate-900">
                  Google Analytics 4 Dashboard (G-KTFKNGZCRJ)
                </h3>
              </div>
              <span className="text-xs font-mono text-amber-700">
                Data API Empty State · Awaiting GA4_PROPERTY_ID
              </span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              The public website embeds measurement tag{' '}
              <span className="font-mono text-slate-900">G-KTFKNGZCRJ</span> with IP anonymization
              and zero PII transmission, excluding all private staff portals. Server-side reporting
              metrics (Visitors, Sessions, Referral Sources, Donation-Page Engagement) are
              intentionally left empty rather than fabricated until GA4 Data API credentials are
              connected.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#1D4ED8]" />
              <h3 className="text-base font-semibold text-slate-900">
                Migrated Media &amp; Brand Asset Registry
              </h3>
            </div>
            <div className="divide-y divide-slate-200">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center gap-5"
                >
                  <img
                    src={asset.localPath}
                    alt={asset.title}
                    className="w-28 h-20 object-contain bg-slate-50 border border-slate-200 rounded p-1 shrink-0"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-900">{asset.title}</p>
                    <p className="text-xs text-slate-600">
                      Source: {asset.sourceUrl} · Attribution: {asset.attribution}
                    </p>
                    <p className="text-xs text-slate-600">{asset.usageScope}</p>
                    <p className="text-xs font-mono text-[#1D4ED8]">
                      {asset.approvalStatus} · {asset.duplicateOrNote}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Security & Audit Logs */}
      {section === 'audit' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShieldAlert className="w-4 h-4 text-[#1D4ED8]" />
                <span>CI Security Scanners</span>
              </div>
              <p className="text-xs text-slate-600">
                GitHub Actions template configures Semgrep SAST, Trivy dependency checks, and
                Gitleaks secret scanning on pull requests.
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Database className="w-4 h-4 text-[#1D4ED8]" />
                <span>Authoritative Hub Boundary</span>
              </div>
              <p className="text-xs text-slate-600">
                PostgreSQL Digital Hub remains authoritative; AI Center uses read-only context and
                never duplicates donor/CRM databases.
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Activity className="w-4 h-4 text-[#1D4ED8]" />
                <span>Audit Log Protection</span>
              </div>
              <p className="text-xs text-slate-600">
                All queries, ingestion actions, RBAC denials, and approvals are logged with PII
                redaction.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">Append-Only Audit Stream</h3>
            </div>
            {auditLogs.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                Switch active role to <span className="font-mono">staff_analyst</span> or{' '}
                <span className="font-mono">super_admin</span> to inspect audit logs.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-mono text-slate-500">
                      <th className="py-2.5 px-4">Timestamp</th>
                      <th className="py-2.5 px-4">Role</th>
                      <th className="py-2.5 px-4">Action</th>
                      <th className="py-2.5 px-4">Outcome</th>
                      <th className="py-2.5 px-4">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2.5 px-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                          {log.timestamp.slice(0, 19).replace('T', ' ')}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-800">{log.actorRole}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-900">{log.action}</td>
                        <td className="py-2.5 px-4 font-mono">
                          <span
                            className={
                              log.outcome === 'blocked' || log.outcome === 'error'
                                ? 'text-red-700'
                                : log.outcome === 'queued_for_approval'
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }
                          >
                            {log.outcome}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">{log.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
