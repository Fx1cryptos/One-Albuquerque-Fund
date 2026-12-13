import { ArrowUpRight } from 'lucide-react';
import { OFFICIAL_REFERENCES } from '../data/hubData';

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-[#F7F4EE]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-3">
            <p className="font-serif text-xl font-semibold text-[#1C1917]">
              One Albuquerque Digital Hub
            </p>
            <p className="text-sm text-stone-600 leading-relaxed max-w-md">
              Built to help connect Albuquerque’s community, resources, and opportunities
              responsibly and transparently. Public facts, deadlines, and approved designations
              must be confirmed with authorized Fund representatives before publication.
            </p>
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-xs font-mono text-stone-500">Verified References</h2>
            <ul className="mt-4 divide-y divide-stone-200 border-t border-b border-stone-200">
              {OFFICIAL_REFERENCES.map((ref) => (
                <li key={ref.url} className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1917] hover:text-[#9A3412] transition-colors"
                    >
                      <span>{ref.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-stone-400" />
                    </a>
                    <p className="text-xs text-stone-500 mt-0.5">{ref.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-stone-500">
          <p>
            Foundation Architecture Preview · Distinct from the City of Albuquerque municipal entity
          </p>
          <p>Copyright © 2026 FX1 Digital Hubs · MIT License</p>
        </div>
      </div>
    </footer>
  );
}
