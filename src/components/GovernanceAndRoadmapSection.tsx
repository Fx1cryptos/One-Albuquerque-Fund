import { useState } from 'react';
import { Lock } from 'lucide-react';
import {
  IMPLEMENTATION_ROADMAP,
  MIND_HEART_BRAIN_PILLARS,
  PLATFORM_MODULES,
  type ModuleCategory,
} from '../data/hubData';

const MODULE_FILTERS: { id: ModuleCategory; label: string }[] = [
  { id: 'all', label: 'All Modules' },
  { id: 'operations', label: 'Operations' },
  { id: 'communications', label: 'Communications & Events' },
  { id: 'governance', label: 'Governance & AI' },
];

const INTEGRITY_PRINCIPLES = [
  {
    title: 'Server-Verified Financial Integrity',
    detail:
      'Payment webhooks require cryptographic signature verification and idempotency keys. Donation, payment, refund, and accounting ledger entries remain distinct and immutable, with controlled reversal entries instead of silent edits.',
  },
  {
    title: 'Least-Privilege RBAC & Confidential Storage',
    detail:
      'Confidential grant attachments, tax receipts, and minor-related volunteer records live in private object storage served exclusively via short-lived, authorized download links.',
  },
  {
    title: 'Strict Legal & Operational Independence',
    detail:
      'The platform preserves the One Albuquerque Fund’s nonprofit identity and never implies that the Fund and the City of Albuquerque are the same legal entity.',
  },
];

export function GovernanceAndRoadmapSection() {
  const [selectedPillarId, setSelectedPillarId] = useState<'mind' | 'heart' | 'brain'>('mind');
  const [moduleFilter, setModuleFilter] = useState<ModuleCategory>('all');

  const activePillar =
    MIND_HEART_BRAIN_PILLARS.find((pillar) => pillar.id === selectedPillarId) ??
    MIND_HEART_BRAIN_PILLARS[0];

  const visibleModules =
    moduleFilter === 'all'
      ? PLATFORM_MODULES
      : PLATFORM_MODULES.filter((mod) => mod.category === moduleFilter);

  return (
    <section id="governance" className="bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20 space-y-20">
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-mono text-stone-500">
                Mind–Heart–Brain AI · Governed Intelligence
              </p>
              <h2
                className="mt-3 font-serif text-3xl lg:text-4xl font-semibold text-[#1C1917] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Three cooperating layers with strict authority limits
              </h2>
              <p className="mt-4 text-base text-stone-600 leading-relaxed">
                Public-facing and internal AI run with separate retrieval scopes, credentials, and
                policies. AI supports summarization and extraction, never autonomous grant
                decisions or financial transfers.
              </p>

              <div
                role="tablist"
                aria-label="Mind Heart Brain AI architecture"
                className="mt-6 flex flex-wrap gap-2"
              >
                {MIND_HEART_BRAIN_PILLARS.map((pillar) => {
                  const isActive = pillar.id === activePillar.id;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedPillarId(pillar.id)}
                      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
                        isActive
                          ? 'bg-[#9A3412] text-[#FBF9F5]'
                          : 'bg-[#F7F4EE] text-stone-700 border border-stone-200 hover:bg-[#EBE6DF]'
                      }`}
                    >
                      {pillar.id.toUpperCase()}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="tabpanel"
              className="lg:col-span-7 p-6 lg:p-8 bg-white border border-stone-200 rounded-lg"
            >
              <p className="text-xs font-mono text-stone-500">{activePillar.subtitle}</p>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
                {activePillar.title}
              </h3>
              <p className="mt-3 text-sm lg:text-base text-stone-600 leading-relaxed">
                {activePillar.summary}
              </p>

              <ul className="mt-6 pt-5 border-t border-stone-200 space-y-3">
                {activePillar.responsibilities.map((item, idx) => (
                  <li key={item} className="flex gap-3 text-sm text-[#1C1917] leading-relaxed">
                    <span className="font-mono text-xs text-stone-400 tabular-nums pt-0.5">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-5 border-t border-stone-200 flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#9A3412] shrink-0 mt-0.5" />
                <p className="text-sm text-stone-700 leading-relaxed">
                  <strong className="font-semibold text-[#1C1917]">Boundary Enforcement:</strong>{' '}
                  {activePillar.boundaryRule}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-10 border-t border-stone-200 grid grid-cols-1 md:grid-cols-3 gap-8">
            {INTEGRITY_PRINCIPLES.map((principle) => (
              <div key={principle.title} className="space-y-2">
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  {principle.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">{principle.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div id="roadmap" className="pt-16 border-t border-stone-200 space-y-14">
          <div>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-mono text-stone-500">
                  Modular Monolith · Target Architecture
                </p>
                <h2
                  className="mt-3 font-serif text-3xl font-semibold text-[#1C1917] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Core platform modules
                </h2>
              </div>

              <div
                role="group"
                aria-label="Filter platform modules"
                className="flex flex-wrap gap-1.5 p-1 bg-[#EBE6DF]/70 rounded-lg self-start"
              >
                {MODULE_FILTERS.map((tab) => {
                  const isActive = moduleFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setModuleFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
                        isActive
                          ? 'bg-white text-[#1C1917] shadow-xs'
                          : 'text-stone-600 hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 border border-stone-200 rounded-lg bg-white divide-y divide-stone-200">
              {visibleModules.map((mod) => (
                <div
                  key={mod.id}
                  className="p-5 lg:px-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
                >
                  <div className="md:col-span-4">
                    <h3 className="font-serif text-lg font-semibold text-[#1C1917]">{mod.name}</h3>
                  </div>
                  <div className="md:col-span-5">
                    <p className="text-sm text-stone-600 leading-relaxed">{mod.summary}</p>
                  </div>
                  <div className="md:col-span-3 md:text-right">
                    <span className="text-xs font-mono text-stone-500">{mod.controls}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-stone-500">
                Delivery Sequence · 7-Phase Roadmap
              </p>
              <h2
                className="mt-3 font-serif text-3xl font-semibold text-[#1C1917] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Phased implementation schedule
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {IMPLEMENTATION_ROADMAP.map((item) => (
                <div
                  key={item.phase}
                  className="p-6 border border-stone-200 rounded-lg bg-[#F7F4EE] flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-mono text-[#9A3412] tabular-nums">{item.phase}</p>
                    <h3 className="mt-2 font-serif text-lg font-semibold text-[#1C1917]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-stone-600 leading-relaxed">{item.focus}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
