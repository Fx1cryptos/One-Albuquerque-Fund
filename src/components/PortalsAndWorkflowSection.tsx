import { useState } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import {
  GRANT_LIFECYCLE_STAGES,
  PORTAL_EXPERIENCES,
} from '../data/hubData';

export function PortalsAndWorkflowSection() {
  const [selectedPortalId, setSelectedPortalId] = useState(PORTAL_EXPERIENCES[0].id);
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  const activePortal =
    PORTAL_EXPERIENCES.find((portal) => portal.id === selectedPortalId) ??
    PORTAL_EXPERIENCES[0];

  const activeStage = GRANT_LIFECYCLE_STAGES[activeStageIndex];

  return (
    <section id="portals" className="border-b border-stone-200 bg-[#F7F4EE]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20 space-y-16">
        <div>
          <div className="max-w-3xl">
            <p className="text-xs font-mono text-stone-500">
              Account Experiences · Role-Scoped Portals
            </p>
            <h2
              className="mt-3 font-serif text-3xl lg:text-4xl font-semibold text-[#1C1917] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Connected portals with server-enforced boundaries
            </h2>
            <p className="mt-4 text-base text-stone-600 leading-relaxed">
              Select a stakeholder role below to inspect its intended portal capabilities and
              data-protection requirements. Every portal enforces least-privilege authorization on
              the server rather than relying on client-side UI hiding.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Stakeholder portals"
            className="mt-8 flex flex-wrap gap-2"
          >
            {PORTAL_EXPERIENCES.map((portal) => {
              const isSelected = portal.id === activePortal.id;
              return (
                <button
                  key={portal.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedPortalId(portal.id)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
                    isSelected
                      ? 'bg-[#1C1917] text-[#FBF9F5]'
                      : 'bg-white text-stone-700 border border-stone-200 hover:bg-[#EBE6DF]/60'
                  }`}
                >
                  {portal.role}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="mt-6 p-6 lg:p-10 bg-white border border-stone-200 rounded-lg grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-stone-500">
                  {activePortal.audience} · Blueprint Specification
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
                  {activePortal.role}
                </h3>
                <p className="mt-3 text-sm lg:text-base text-stone-600 leading-relaxed">
                  {activePortal.summary}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-stone-200 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#1E3A8A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-mono text-[#1E3A8A]">Security Control</p>
                  <p className="mt-1 text-sm text-stone-700 leading-relaxed">
                    {activePortal.safeguard}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 lg:border-l lg:border-stone-200 lg:pl-8">
              <h4 className="text-xs font-mono text-stone-500">Planned Portal Capabilities</h4>
              <ul className="mt-4 divide-y divide-stone-200">
                {activePortal.capabilities.map((capability, idx) => (
                  <li key={capability} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                    <span className="text-xs font-mono text-stone-400 tabular-nums pt-0.5">
                      0{idx + 1}
                    </span>
                    <span className="text-sm lg:text-base text-[#1C1917] leading-relaxed">
                      {capability}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div id="grant-workflow" className="pt-12 border-t border-stone-200">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-mono text-stone-500">
                Grants Lifecycle · Configurable 9-Stage Process
              </p>
              <h2
                className="mt-3 font-serif text-3xl font-semibold text-[#1C1917] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Transparent grantmaking from draft to verified outcome
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveStageIndex((i) => Math.max(0, i - 1))}
                disabled={activeStageIndex === 0}
                aria-label="Previous grant stage"
                className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-stone-700 bg-white border border-stone-200 rounded-md hover:bg-[#EBE6DF]/60 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveStageIndex((i) =>
                    Math.min(GRANT_LIFECYCLE_STAGES.length - 1, i + 1)
                  )
                }
                disabled={activeStageIndex === GRANT_LIFECYCLE_STAGES.length - 1}
                aria-label="Next grant stage"
                className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-stone-700 bg-white border border-stone-200 rounded-md hover:bg-[#EBE6DF]/60 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2">
            {GRANT_LIFECYCLE_STAGES.map((stage, index) => {
              const isActive = index === activeStageIndex;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveStageIndex(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`p-3 text-left rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
                    isActive
                      ? 'bg-[#9A3412] text-[#FBF9F5] border-[#9A3412]'
                      : 'bg-white text-[#1C1917] border-stone-200 hover:bg-[#EBE6DF]/50'
                  }`}
                >
                  <span
                    className={`block text-xs font-mono tabular-nums ${
                      isActive ? 'text-[#FBF9F5]/80' : 'text-stone-400'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span className="mt-1 block text-xs font-semibold leading-snug">
                    {stage.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 p-6 lg:p-8 bg-white border border-stone-200 rounded-lg grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-mono text-stone-500 tabular-nums">
                Stage {activeStage.step} of 09 · {activeStage.actor}
              </p>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
                {activeStage.name}
              </h3>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm lg:text-base text-stone-700 leading-relaxed">
                {activeStage.description}
              </p>
            </div>
            <div className="lg:col-span-3 pt-4 lg:pt-0 lg:border-l lg:border-stone-200 lg:pl-6">
              <p className="text-xs font-mono text-[#1E3A8A]">Governance Rule</p>
              <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                {activeStage.controlNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
