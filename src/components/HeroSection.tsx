import { useState } from 'react';
import { ArrowUpRight, Landmark } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/hubData';

const FOUNDATION_PILLARS = [
  {
    label: 'Architecture Stage',
    value: 'Initial Foundation',
    detail: 'Modular monolith blueprint without simulated live payments',
  },
  {
    label: 'Legal Governance',
    value: 'Independent Nonprofit',
    detail: 'Distinct from the City of Albuquerque municipal government',
  },
  {
    label: 'Access Standard',
    value: 'WCAG 2.2 AA',
    detail: 'Server-side RBAC and least-privilege resource controls',
  },
  {
    label: 'AI Oversight',
    value: 'Human-Approved',
    detail: 'Mind–Heart–Brain separation with zero autonomous grants',
  },
];

export function HeroSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="mission" className="border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono tracking-wider text-stone-500">
                One Albuquerque Fund · Digital Hub Foundation · Albuquerque, NM
              </p>

              <h1
                className="mt-5 font-serif font-semibold text-[#1C1917] tracking-tight leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                Connecting community, businesses, and nonprofits across Albuquerque.
              </h1>

              <p className="mt-6 text-base lg:text-lg text-stone-700 leading-relaxed max-w-2xl">
                The One Albuquerque Digital Hub is designed as a unified civic operating platform
                bringing public information, grantmaking workflows, donor stewardship, volunteer
                coordination, and governed organizational knowledge into one transparent system.
              </p>

              <div className="mt-6 pt-5 border-t border-stone-200 text-sm text-stone-600 leading-relaxed max-w-2xl">
                <strong className="font-semibold text-[#1C1917]">Governance Notice:</strong>{' '}
                This application reflects the foundation-stage architecture documented in the
                repository. It does not claim live payment processing, active grant cycles, or
                official endorsement without Fund authorization, and maintains strict separation
                between the independent Fund and the City of Albuquerque.
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#portals"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-[#FBF9F5] bg-[#9A3412] rounded-md hover:bg-[#7C2D12] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
              >
                Explore Account Portals
              </a>

              <a
                href="https://onealbuquerquefund.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1C1917] border border-stone-300 rounded-md hover:bg-[#EBE6DF]/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
              >
                <span>Official Fund Website</span>
                <ArrowUpRight className="w-4 h-4 text-stone-500" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <figure className="flex-1 flex flex-col">
              <div className="relative flex-1 min-h-[300px] lg:min-h-[420px] rounded-lg overflow-hidden border border-stone-200 bg-[#EBE6DF]">
                {!imageError ? (
                  <img
                    src={MEDIA_ASSETS.heroVista}
                    alt="Panoramic afternoon view across an Albuquerque civic plaza toward the Sandia Mountains"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EBE6DF] to-[#D6CEBE]">
                    <Landmark className="w-10 h-10 text-[#9A3412] mb-3" />
                    <p className="font-serif text-lg text-[#1C1917]">
                      One Albuquerque Digital Hub
                    </p>
                    <p className="mt-1 text-xs text-stone-600">
                      Sandia Foothills &amp; Civic Commons, Albuquerque, New Mexico
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="mt-2.5 text-xs font-serif italic text-stone-500">
                Albuquerque civic gathering space looking east toward the Sandia Mountains.
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FOUNDATION_PILLARS.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <p className="text-xs font-mono text-stone-500">{item.label}</p>
              <p className="font-serif text-lg font-semibold text-[#1C1917]">{item.value}</p>
              <p className="text-sm text-stone-600 leading-snug">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
