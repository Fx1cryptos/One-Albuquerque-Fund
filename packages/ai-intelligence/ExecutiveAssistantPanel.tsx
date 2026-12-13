import { useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, Send, Sparkles } from 'lucide-react';
import type {
  AIProviderId,
  AIQueryResponse,
  ProviderStatus,
  UserRole,
} from '../shared-types/index';

interface ExecutiveAssistantPanelProps {
  role: UserRole;
  providers: ProviderStatus[];
  onRefreshAudit?: () => void;
}

const SAMPLE_PROMPTS = [
  'Prepare an executive brief summarizing One Albuquerque Fund governance boundaries and the six public priority areas.',
  'Review our active grantmaking lifecycle rules and identify where human approval is mandatory.',
  'Summarize known evidence gaps in the Community Housing & Workforce matrix without inventing figures.',
];

export function ExecutiveAssistantPanel({
  role,
  providers,
  onRefreshAudit,
}: ExecutiveAssistantPanelProps) {
  const [selectedProvider, setSelectedProvider] = useState<AIProviderId>('gemini');
  const [prompt, setPrompt] = useState(SAMPLE_PROMPTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIQueryResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-hub-role': role,
        },
        body: JSON.stringify({
          module: 'executive',
          provider: selectedProvider,
          prompt,
          role,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'AI provider returned an error.');
        setResult(null);
      } else {
        setResult(data as AIQueryResponse);
        onRefreshAudit?.();
      }
    } catch {
      setError('Unable to reach the AI Intelligence backend server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-mono text-[#1D4ED8]">
              Module 01 · AI Executive Assistant
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-slate-900">
              Grounded executive briefs &amp; organizational Q&amp;A
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Queries are filtered on the server by your active role ({role}) and cite approved
              documents.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {providers.map((provider) => {
              const active = selectedProvider === provider.id;
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => setSelectedProvider(provider.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {provider.id === 'gemini' ? 'Gemini' : 'Qwen'} ·{' '}
                  {provider.status === 'connected' ? 'Ready' : provider.status}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="exec-prompt"
              className="block text-xs font-mono text-slate-500 mb-2"
            >
              Executive Question or Brief Request
            </label>
            <textarea
              id="exec-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask an authorized organizational question or request a meeting brief..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PROMPTS.map((sample, idx) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setPrompt(sample)}
                  className="px-2.5 py-1.5 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                >
                  Preset {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1D4ED8] text-white rounded-md hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Synthesizing...' : 'Run Grounded Query'}</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-5 p-4 bg-red-50 border border-red-200 rounded-md flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="text-sm text-red-900">
              <p className="font-semibold">Provider Unavailable</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-600">
                <Sparkles className="w-4 h-4 text-[#1D4ED8]" />
                <span>
                  Model: {result.modelName} · Latency: {result.latencyMs}ms
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{result.citations.length} Sources Grounded</span>
              </span>
            </div>

            <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
              {result.answer}
            </div>

            <p className="pt-4 border-t border-slate-200 text-xs text-slate-500">
              {result.governanceNotice}
            </p>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#1D4ED8]" />
              <h3 className="text-sm font-semibold text-slate-900">Retrieved Citations</h3>
            </div>

            <div className="divide-y divide-slate-200">
              {result.citations.map((cite) => (
                <div key={cite.documentId} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <p className="text-xs font-mono text-[#1D4ED8]">
                    {cite.documentId} · {cite.version}
                  </p>
                  <p className="text-sm font-medium text-slate-900">{cite.title}</p>
                  <p className="text-xs text-slate-500">{cite.sourceRef}</p>
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">{cite.excerpt}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
