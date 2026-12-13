import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Shield, X } from 'lucide-react';
import type { ProviderStatus, UserRole } from '../packages/shared-types/index';
import { trackPublicInteraction, trackPublicPageView } from '../packages/ai-intelligence/analytics';
import { PublicHubView } from '../packages/ai-intelligence/PublicHubView';
import { ExecutiveAssistantPanel } from '../packages/ai-intelligence/ExecutiveAssistantPanel';
import { KnowledgeCenterPanel } from '../packages/ai-intelligence/KnowledgeCenterPanel';
import { GrantAndImpactPanel } from '../packages/ai-intelligence/GrantAndImpactPanel';
import { OperationsAdminPanel } from '../packages/ai-intelligence/OperationsAdminPanel';

type AppTab = 'public' | 'executive' | 'knowledge' | 'grants' | 'impact' | 'admin';

const NAV_ITEMS: { id: Exclude<AppTab, 'impact'>; label: string }[] = [
  { id: 'public', label: 'Public Hub' },
  { id: 'executive', label: 'Executive AI' },
  { id: 'knowledge', label: 'Knowledge Center' },
  { id: 'grants', label: 'Grants & Impact' },
  { id: 'admin', label: 'Admin & Integrations' },
];

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'super_admin', label: 'Super Admin (Test Role)' },
  { value: 'program_officer', label: 'Program Officer (Test Role)' },
  { value: 'communications_lead', label: 'Communications Lead (Test Role)' },
  { value: 'staff_analyst', label: 'Staff Analyst (Test Role)' },
  { value: 'public_viewer', label: 'Public Viewer (Test Role)' },
];

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('public');
  const [role, setRole] = useState<UserRole>('staff_analyst');
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function refreshProviders() {
    try {
      const res = await fetch('/api/ai/providers');
      if (res.ok) {
        const data = await res.json();
        setProviders(data.providers || []);
      }
    } catch {
      // Handled gracefully by workspace status banners
    }
  }

  useEffect(() => {
    refreshProviders();
  }, []);

  useEffect(() => {
    if (activeTab === 'public') {
      trackPublicPageView('One Albuquerque Fund — Public Hub', '/');
    }
  }, [activeTab]);

  const isStaffWorkspace = activeTab !== 'public';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#1D4ED8] focus:text-white focus:rounded-md focus:text-sm"
      >
        Skip to main content
      </a>

      {/* Clean 3-Zone Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Fund Brand Logo + Single-line Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('public')}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            <img
              src="/assets/aistudio/IMG_8272_52f3220e.jpeg"
              alt="One Albuquerque Fund logo"
              className="h-9 w-auto object-contain shrink-0"
            />
            <span className="font-serif text-lg font-semibold tracking-tight text-[#0B1D3A]">
              One Albuquerque AI
            </span>
          </button>

          {/* Zone 2: Concise Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const isSelected =
                activeTab === item.id || (item.id === 'grants' && activeTab === 'impact');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'text-[#1D4ED8] underline underline-offset-8 decoration-2'
                      : 'hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://onealbuquerquefund.org/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackPublicInteraction(
                  'header_official_website',
                  'external_org_link',
                  'https://onealbuquerquefund.org/'
                )
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B1D3A] text-white rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Official Fund Site</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-6 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2.5 text-sm font-medium text-slate-700 border-b border-slate-100 last:border-b-0"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Workspace RBAC & Mode Context Bar (shown inside AI/Admin workspaces) */}
      {isStaffWorkspace && (
        <div className="bg-[#0B1D3A] text-white border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-200">
              <Shield className="w-4 h-4 text-blue-300 shrink-0" />
              <span>
                Prototype Sandbox · Fictional test data only · Server-enforced RBAC active
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="role-selector" className="text-xs font-mono text-blue-200">
                Simulated Hub Role:
              </label>
              <select
                id="role-selector"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="px-2.5 py-1 text-xs font-medium bg-slate-900 text-white border border-slate-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      <main id="main-content" className="flex-1">
        {activeTab === 'public' && (
          <PublicHubView onNavigateWorkspace={(tab) => setActiveTab(tab)} />
        )}

        {isStaffWorkspace && (
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8">
            {activeTab === 'executive' && (
              <ExecutiveAssistantPanel role={role} providers={providers} />
            )}

            {activeTab === 'knowledge' && <KnowledgeCenterPanel role={role} />}

            {(activeTab === 'grants' || activeTab === 'impact') && (
              <GrantAndImpactPanel
                role={role}
                initialSubTab={activeTab === 'impact' ? 'impact' : 'grants'}
              />
            )}

            {activeTab === 'admin' && (
              <OperationsAdminPanel
                role={role}
                providers={providers}
                onProvidersUpdated={refreshProviders}
              />
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
          <p>
            One Albuquerque AI Intelligence Center · Complementary module for Fx1cryptos/One-Albuquerque-Fund
          </p>
          <p>
            Independent nonprofit platform · Preserves{' '}
            <a
              href="https://onealbuquerquefund.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1D4ED8] hover:underline"
            >
              onealbuquerquefund.org
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
