import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { COMMUNITY_PRIORITIES } from '../data/hubData';

export function PrioritiesSection() {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const featuredPriorities = COMMUNITY_PRIORITIES.filter((p) => p.image);
  const additionalPriorities = COMMUNITY_PRIORITIES.filter((p) => !p.image);

  return (
    <section id="priorities" className="border-b border-stone-200 bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <div className="max-w-3xl">
          <p className="text-xs font-mono text-stone-500">
            Public Priorities · Documented Focus Areas
          </p>
          <h2
            className="mt-3 font-serif text-3xl lg:text-4xl font-semibold text-[#1C1917] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Six core areas supporting Albuquerque residents and local organizations
          </h2>
          <p className="mt-4 text-base text-stone-600 leading-relaxed">
            Publicly cited priorities of the One Albuquerque Fund center on six interconnected
            community needs. Specific grant deadlines, approved designations, and verified impact
            figures are published only once confirmed by authorized Fund representatives.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {featuredPriorities.map((priority) => (
            <article
              key={priority.id}
              className="flex flex-col border border-stone-200 rounded-lg bg-white overflow-hidden"
            >
              <div className="aspect-[4/3] bg-[#EBE6DF] overflow-hidden border-b border-stone-200">
                {priority.image && !failedImages[priority.id] ? (
                  <img
                    src={priority.image}
                    alt={priority.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [priority.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EBE6DF]">
                    <Building2 className="w-8 h-8 text-[#9A3412] mb-2" />
                    <p className="font-serif text-base text-[#1C1917]">{priority.title}</p>
                  </div>
                )}
              </div>

              <div className="p-6 lg:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-stone-500 tabular-nums">
                    Priority {priority.index}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
                    {priority.title}
                  </h3>
                  <p className="mt-3 text-sm lg:text-base text-stone-600 leading-relaxed">
                    {priority.summary}
                  </p>
                </div>

                {priority.imageCaption && (
                  <p className="mt-6 pt-4 border-t border-stone-200 text-xs font-serif italic text-stone-500">
                    {priority.imageCaption}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {additionalPriorities.map((priority) => (
            <article
              key={priority.id}
              className="p-6 border border-stone-200 rounded-lg bg-[#F7F4EE] flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-mono text-stone-500 tabular-nums">
                  Priority {priority.index}
                </p>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
                  {priority.title}
                </h3>
                <p className="mt-3 text-sm text-stone-600 leading-relaxed">
                  {priority.summary}
                </p>
              </div>
              <p className="mt-5 pt-4 border-t border-stone-200 text-xs text-stone-500 leading-relaxed">
                {priority.scopeNote}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
