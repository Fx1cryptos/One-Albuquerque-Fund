import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, FileCheck2, Megaphone, Sparkles, TrendingUp } from 'lucide-react';
import type {
  AIProviderId,
  AIQueryResponse,
  GrantOpportunity,
  UserRole,
} from '../shared-types/index';

interface GrantAndImpactPanelProps {
  role: UserRole;
  initialSubTab?: 'grants' | 'impact' | 'fundraising' | 'communications';
  onRefreshAudit?: () => void;
}

export function GrantAndImpactPanel({
  role,
  initialSubTab = 'grants',
  onRefreshAudit,
}: GrantAndImpactPanelProps) {
  const [subTab, setSubTab] = useState<'grants' | 'impact' | 'fundraising' | 'communications'>(
    initialSubTab
  );
  const [opportunities, setOpportunities] = useState<GrantOpportunity[]>([]);
  const [selectedOpp, setSelectedOpp] = useState<GrantOpportunity | null>(null);
  const [provider, setProvider] = useState<AIProviderId>('gemini');
  const [customInput, setCustomInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AIQueryResponse | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    fetch('/api/grants')
      .then((res) => res.json())
      .then((data) => {
        const opps = data.opportunities || [];
        setOpportunities(opps);
        if (opps.length > 0) setSelectedOpp(opps[0]);
      })
      .catch(() => {});
  }, []);

  async function runModulePrompt(module: 'grants' | 'impact' | 'fundraising' | 'communications', promptText: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-hub-role': role,
        },
        body: JSON.stringify({
          module,
          provider,
          prompt: promptText,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'AI provider call failed.');
        setAiResult(null);
      } else {
        setAiResult(data as AIQueryResponse);
        onRefreshAudit?.();
      }
    } catch {
      setError('Unable to reach server AI endpoint.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Sub-module selector */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-[#1D4ED8]">
              Modules 03–06 · Operational AI Workspaces
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-slate-900">
              Grant, Impact, Fundraising &amp; Communications Intelligence
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'grants', label: 'Grant Intelligence' },
                { id: 'impact', label: 'Impact Intelligence' },
                { id: 'fundraising', label: 'Fundraising Intelligence' },
                { id: 'communications', label: 'Communications Intelligence' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSubTab(item.id);
                  setAiResult(null);
                  setError(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  subTab === item.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Active Provider:{' '}
            <button
              type="button"
              onClick={() => setProvider((p) => (p === 'gemini' ? 'qwen' : 'gemini'))}
              className="font-mono font-semibold text-[#1D4ED8] underline underline-offset-2"
            >
              {provider === 'gemini' ? 'Gemini (gemini-4-hydrogen)' : 'Qwen Inference'}
            </button>{' '}
            (click to switch)
          </span>
          <span>
            Human-in-the-loop: Grant proposals and communications drafts automatically queue for
            authorized review.
          </span>
        </div>
      </div>

      {/* Grants Tab */}
      {subTab === 'grants' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {opportunities.map((opp) => {
              const active = selectedOpp?.id === opp.id;
              return (
                <button
                  key={opp.id}
                  type="button"
                  onClick={() => setSelectedOpp(opp)}
                  className={`w-full text-left p-5 rounded-lg border transition-colors ${
                    active
                      ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-[#1D4ED8]'
                  }`}
                >
                  <p className={`text-xs font-mono ${active ? 'text-blue-200' : 'text-slate-500'}`}>
                    {opp.funder}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold">{opp.programTitle}</h3>
                  <p className={`mt-2 text-xs font-mono tabular-nums ${active ? 'text-slate-200' : 'text-slate-600'}`}>
                    Deadline: {opp.deadline} · {opp.estimatedRange}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            {selectedOpp ? (
              <>
                <div>
                  <p className="text-xs font-mono text-[#1D4ED8]">
                    {selectedOpp.priorityAlignment} · Fictional Test Record
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-slate-900">
                    {selectedOpp.programTitle}
                  </h3>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                    {selectedOpp.eligibilitySummary}
                  </p>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-md">
                  <p className="text-xs font-mono text-amber-800">
                    Identified Missing Evidence / Pre-Submission Gaps
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-amber-950">
                    {selectedOpp.missingRequirements.map((reqItem) => (
                      <li key={reqItem}>• {reqItem}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      runModulePrompt(
                        'grants',
                        `Compare grant opportunity "${selectedOpp.programTitle}" (${selectedOpp.funder}) against our approved One Albuquerque Fund documents. Extract eligibility requirements, list missing evidence (${selectedOpp.missingRequirements.join('; ')}), and draft a preliminary application outline marked for human review.`
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#1D4ED8] text-white rounded-md hover:bg-blue-800 disabled:opacity-50"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>
                      {loading ? 'Drafting Proposal...' : 'Draft Proposal & Queue for Human Review'}
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500">Loading test grant opportunities...</p>
            )}
          </div>
        </div>
      )}

      {/* Impact Tab */}
      {subTab === 'impact' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-md">
              <p className="text-xs font-mono text-slate-500">Verified Intake Status (Test)</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-slate-900 tabular-nums">
                11 / 14 Partners
              </p>
              <p className="mt-1 text-xs text-slate-600">
                From sandbox matrix doc-impact-03 (3 pending supervisor sign-off)
              </p>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-md">
              <p className="text-xs font-mono text-slate-500">Evidence Integrity Rule</p>
              <p className="mt-1 font-serif text-xl font-semibold text-slate-900">
                Zero Fabricated Metrics
              </p>
              <p className="mt-1 text-xs text-slate-600">
                AI strictly separates verified facts from unconfirmed estimates
              </p>
            </div>
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-md">
              <p className="text-xs font-mono text-amber-800">Missing Evidence Flagged</p>
              <p className="mt-1 font-serif text-xl font-semibold text-amber-950">2 Required Logs</p>
              <p className="mt-1 text-xs text-amber-900">
                Workforce Cohort B attestation &amp; Housing utility reconciliation
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                runModulePrompt(
                  'impact',
                  'Generate an Impact Intelligence briefing strictly separating verified facts from missing evidence in doc-impact-03 and doc-mission-01. Do not invent any beneficiary totals or financial outcomes.'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#1D4ED8] text-white rounded-md hover:bg-blue-800 disabled:opacity-50"
            >
              <TrendingUp className="w-4 h-4" />
              <span>{loading ? 'Analyzing...' : 'Run Evidence Gap & Impact Audit'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Fundraising Tab */}
      {subTab === 'fundraising' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4">
            <img
              src="/assets/aistudio/IMG_8276_c4c09dbe.jpeg"
              alt="Give Where You Live GivingTuesday campaign asset"
              className="w-full h-auto border border-slate-200 rounded-md"
            />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-mono text-[#1D4ED8]">
              Aggregate Campaign Strategy · Read-Only Ledger Posture
            </p>
            <h3 className="font-serif text-2xl font-semibold text-slate-900">
              GivingTuesday &amp; Donor Stewardship Strategy
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Analyzes authorized aggregate campaign notes and recommends GivingTuesday outreach
              approaches. Stripe checkout and refund actions remain isolated and disabled in
              prototype mode; live payment keys require explicit executive authorization.
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                runModulePrompt(
                  'fundraising',
                  'Based on doc-fundraising-04 and doc-mission-01, recommend a consent-aware GivingTuesday ("Give Where You Live") campaign checklist without initiating any financial transfers or inventing donor totals.'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#0B1D3A] text-white rounded-md hover:bg-slate-800 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Generating Strategy...' : 'Generate GivingTuesday Strategy'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Communications Tab */}
      {subTab === 'communications' && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <p className="text-xs font-mono text-[#1D4ED8]">
            Drafting &amp; Approval Gate · Zero Autonomous Publishing
          </p>
          <h3 className="font-serif text-xl font-semibold text-slate-900">
            Draft donor updates, newsletters &amp; social content
          </h3>
          <textarea
            rows={3}
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Describe the newsletter, donor update, or GivingTuesday social announcement to draft..."
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              runModulePrompt(
                'communications',
                customInput.trim() ||
                  'Draft a GivingTuesday donor update inviting Albuquerque residents to support our six community priorities via onealbuquerquefund.org, clearly marked for human approval.'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#1D4ED8] text-white rounded-md hover:bg-blue-800 disabled:opacity-50"
          >
            <Megaphone className="w-4 h-4" />
            <span>
              {loading ? 'Drafting...' : 'Generate Draft & Send to Approval Queue'}
            </span>
          </button>
        </div>
      )}

      {/* Shared Error & Response Output */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md flex items-start gap-3 text-sm text-red-900">
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">AI Request Error</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {aiResult && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <span className="text-xs font-mono text-slate-600">
              {aiResult.modelName} · {aiResult.latencyMs}ms · {aiResult.citations.length} Citations
            </span>
            {aiResult.requiresHumanApproval && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <CheckCircle2 className="w-4 h-4" />
                <span>Queued for Human Review ({aiResult.approvalDraftId})</span>
              </span>
            )}
          </div>
          <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
            {aiResult.answer}
          </div>
          <p className="text-xs text-slate-500 pt-3 border-t border-slate-200">
            {aiResult.governanceNotice}
          </p>
        </div>
      )}
    </div>
  );
}
