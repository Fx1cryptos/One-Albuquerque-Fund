import { ArrowUpRight, Calendar, Globe, HeartHandshake, Mail, ShieldCheck, Users } from 'lucide-react';
import { trackPublicInteraction } from './analytics';

export const SOCIAL_CHANNELS = [
  {
    name: 'Facebook (Community Page)',
    href: 'https://www.facebook.com/share/1AS5WoEHuz/?mibextid=wwXIfr',
    handle: 'One Albuquerque Fund',
  },
  {
    name: 'Facebook (Campaign Share)',
    href: 'https://www.facebook.com/share/1ANAiY2Qik/?mibextid=wwXIfr',
    handle: 'Community Initiatives',
  },
  {
    name: 'X (Twitter)',
    href: 'https://x.com/oneabq_fund?s=11',
    handle: '@oneabq_fund',
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@oneabqmedia?si=mwKlcLEN4RUgUvGi',
    handle: '@oneabqmedia',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/weareoneabq/?hl=en',
    handle: '@weareoneabq',
  },
];

const PUBLIC_PRIORITIES = [
  {
    index: '01',
    title: 'Youth Opportunity',
    summary:
      'Connecting Albuquerque philanthropy and community providers to expand mentorship, education, and safe youth programming.',
  },
  {
    index: '02',
    title: 'Housing & Homelessness',
    summary:
      'Supporting housing stability, shelter capacity, and wrap-around resident services across Bernalillo County.',
  },
  {
    index: '03',
    title: 'Minority Business Support',
    summary:
      'Partnering with local incubators and community lenders to strengthen underrepresented entrepreneurs and small businesses.',
  },
  {
    index: '04',
    title: 'Workforce Development',
    summary:
      'Aligning training pathways and local employers to create durable regional career opportunities.',
  },
  {
    index: '05',
    title: 'Public Safety',
    summary:
      'Backing community-rooted prevention and neighborhood resilience programs alongside verified nonprofit partners.',
  },
  {
    index: '06',
    title: 'Access to Healthcare',
    summary:
      'Improving equitable connections to primary, behavioral, and preventive care resources for residents.',
  },
];

interface PublicHubViewProps {
  onNavigateWorkspace: (tab: 'executive' | 'knowledge' | 'grants' | 'impact' | 'admin') => void;
}

export function PublicHubView({ onNavigateWorkspace }: PublicHubViewProps) {
  return (
    <div className="bg-[#F8FAFC]">
      {/* Hero Section */}
      <section className="bg-[#0B1D3A] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-mono tracking-wider text-blue-200">
              One Albuquerque Fund · Complementary AI &amp; Digital Operations Hub
            </p>

            <h1
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.12] text-white"
              style={{ textWrap: 'balance' }}
            >
              Intelligent civic stewardship for Albuquerque’s community, businesses, and nonprofits.
            </h1>

            <p className="text-base lg:text-lg text-slate-200 leading-relaxed max-w-2xl">
              This enterprise AI Intelligence and Knowledge Center complements the existing One
              Albuquerque Digital Hub—delivering governed organizational knowledge, grant
              research, impact verification, and communications drafting with human oversight.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  trackPublicInteraction('explore_ai_center', 'navigation', 'Hero AI Assistant CTA');
                  onNavigateWorkspace('executive');
                }}
                className="px-5 py-2.5 text-sm font-semibold bg-[#1D4ED8] text-white rounded-md hover:bg-blue-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explore AI Intelligence Center
              </button>

              <a
                href="https://onealbuquerquefund.org/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackPublicInteraction(
                    'visit_official_org_site',
                    'external_org_link',
                    'https://onealbuquerquefund.org/'
                  )
                }
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium bg-white text-[#0B1D3A] rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Visit Our Official Fund Website</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => {
                  trackPublicInteraction('explore_grants_cta', 'navigation', 'Grant Intelligence');
                  onNavigateWorkspace('grants');
                }}
                className="px-4 py-2.5 text-sm font-medium text-blue-100 border border-blue-400/40 rounded-md hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                Discover Grant Intelligence
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl pt-2 border-t border-white/15">
              Independent Governance: One Albuquerque Fund is an independent nonprofit organization.
              The existing{' '}
              <span className="font-mono text-white">onealbuquerquefund.org</span> website remains
              independently hosted and operational.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-lg overflow-hidden border border-slate-200 shadow-sm">
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src="/assets/aistudio/00F64E27-F8ED-4CE6-8D6B-223104DF9DCD_2b6b0ccb.jpeg"
                  alt="One Albuquerque community members and volunteers gathered in front of the One Albuquerque civic monument"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 bg-white text-[#0F172A] flex items-center justify-between gap-4 border-t border-slate-200">
                <div>
                  <p className="text-xs font-mono text-slate-500">Community Archive Asset</p>
                  <p className="text-sm font-medium text-slate-900">
                    Volunteers &amp; Community Partners at One Albuquerque Plaza
                  </p>
                </div>
                <img
                  src="/assets/aistudio/IMG_8272_52f3220e.jpeg"
                  alt="One Albuquerque Fund official logo"
                  className="h-9 w-auto object-contain shrink-0"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Action Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <button
            type="button"
            onClick={() => {
              trackPublicInteraction('cta_support_mission', 'fundraising_cta', 'Support Our Mission');
              onNavigateWorkspace('impact');
            }}
            className="text-left p-4 rounded-md border border-slate-200 hover:border-[#1D4ED8] transition-colors flex items-start gap-3"
          >
            <HeartHandshake className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Support Our Mission</p>
              <p className="text-xs text-slate-600 mt-1">
                Review verified impact &amp; GivingTuesday readiness
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              trackPublicInteraction('cta_volunteer_interest', 'volunteer_cta', 'Become a Volunteer');
              onNavigateWorkspace('knowledge');
            }}
            className="text-left p-4 rounded-md border border-slate-200 hover:border-[#1D4ED8] transition-colors flex items-start gap-3"
          >
            <Users className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Explore Community Initiatives</p>
              <p className="text-xs text-slate-600 mt-1">
                Search approved Fund charters &amp; program documents
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              trackPublicInteraction('cta_events_calendar', 'navigation', 'Upcoming Events');
              onNavigateWorkspace('admin');
            }}
            className="text-left p-4 rounded-md border border-slate-200 hover:border-[#1D4ED8] transition-colors flex items-start gap-3"
          >
            <Calendar className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Operations &amp; Integrations</p>
              <p className="text-xs text-slate-600 mt-1">
                Inspect Workspace, Stripe, Mailchimp &amp; Hub API status
              </p>
            </div>
          </button>

          <a
            href="https://onealbuquerquefund.org/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackPublicInteraction(
                'cta_official_donate_redirect',
                'external_org_link',
                'Make a Donation on Official Site'
              )
            }
            className="text-left p-4 rounded-md border border-slate-200 hover:border-[#1D4ED8] transition-colors flex items-start gap-3"
          >
            <Globe className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-slate-900 inline-flex items-center gap-1">
                <span>Official Fund Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Visit onealbuquerquefund.org for official donations &amp; news
              </p>
            </div>
          </a>
        </div>
      </section>

      {/* Six Core Priorities */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-18">
        <div className="max-w-3xl">
          <p className="text-xs font-mono text-[#1D4ED8]">
            Verified Public Priorities · One Albuquerque Fund
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-slate-900">
            Six focus areas strengthening Albuquerque neighborhoods
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Program details and active grant cycles are surfaced strictly from approved Fund
            documentation. Fictional test records inside the AI workspaces are clearly labeled until
            production Hub synchronization is authorized.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PUBLIC_PRIORITIES.map((item) => (
            <article
              key={item.index}
              className="p-6 bg-white border border-slate-200 rounded-lg flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-mono text-slate-400 tabular-nums">
                  Priority {item.index}
                </p>
                <h3 className="mt-2 font-serif text-xl font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{item.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* GivingTuesday Campaign & Municipal Partnership Boundary */}
      <section className="bg-white border-t border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <img
                src="/assets/aistudio/IMG_8276_c4c09dbe.jpeg"
                alt="Give Where You Live GivingTuesday One Albuquerque Fund campaign graphic"
                className="w-full h-auto object-contain"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-mono text-[#1D4ED8]">
              Fundraising &amp; Stewardship · Give Where You Live
            </p>
            <h2 className="font-serif text-3xl font-semibold text-slate-900">
              Consent-aware fundraising &amp; GivingTuesday readiness
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              The AI Intelligence Center supports campaign preparation, Mailchimp consent
              verification, and aggregate trend analysis while keeping the existing Digital Hub CRM
              and PostgreSQL financial ledger authoritative. No live charges, refunds, or bulk
              emails execute without explicit human authorization.
            </p>

            <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-md flex flex-col sm:flex-row sm:items-center gap-4">
              <img
                src="/assets/aistudio/ABQ_1_81674609.jpg"
                alt="City of Albuquerque One Albuquerque civic partnership reference mark"
                className="h-12 w-auto object-contain bg-white p-1.5 border border-slate-200 rounded shrink-0"
              />
              <div className="text-xs text-slate-600 leading-relaxed">
                <strong className="font-semibold text-slate-900">
                  Municipal Partnership Distinction:
                </strong>{' '}
                Civic initiatives reference City of Albuquerque collaborations where authorized,
                while preserving the One Albuquerque Fund’s distinct nonprofit identity and legal
                separation.
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  trackPublicInteraction(
                    'giving_tuesday_intelligence',
                    'fundraising_cta',
                    'Open Fundraising Intelligence'
                  );
                  onNavigateWorkspace('impact');
                }}
                className="px-4 py-2 text-sm font-medium bg-[#0B1D3A] text-white rounded-md hover:bg-slate-800 transition-colors"
              >
                Open Fundraising &amp; Impact Workspace
              </button>
              <a
                href="https://www.cabq.gov/one-abq-housing-fund"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackPublicInteraction(
                    'visit_cabq_housing_reference',
                    'external_org_link',
                    'cabq.gov/one-abq-housing-fund'
                  )
                }
                className="inline-flex items-center gap-1 text-sm font-medium text-[#1D4ED8] hover:underline"
              >
                <span>City Housing Fund Reference</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Social Media & Contact Footer Band */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <img
              src="/assets/aistudio/IMG_8272_52f3220e.jpeg"
              alt="One Albuquerque Fund logo"
              className="h-12 w-auto object-contain"
            />
            <p className="text-sm text-slate-600 leading-relaxed">
              Connect with One Albuquerque Fund channels or contact authorized Fund representatives
              through the official website. Social links shown here are configurable by Super Admin
              and do not assert platform verification until independently confirmed.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
              <span>Privacy-first GA4 measurement (G-KTFKNGZCRJ) on public views only</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="text-xs font-mono text-slate-500">Supplied Social &amp; Media Links</h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SOCIAL_CHANNELS.map((channel) => (
                <a
                  key={channel.href}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackPublicInteraction('social_channel_click', 'social_link', channel.name)
                  }
                  className="p-3.5 bg-white border border-slate-200 rounded-md hover:border-[#1D4ED8] transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">{channel.name}</p>
                    <p className="text-xs text-slate-500">{channel.handle}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                </a>
              ))}

              <a
                href="https://onealbuquerquefund.org/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackPublicInteraction(
                    'contact_official_site',
                    'external_org_link',
                    'Contact via Official Website'
                  )
                }
                className="p-3.5 bg-[#0B1D3A] text-white rounded-md hover:bg-slate-800 transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-blue-300 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Contact One Albuquerque Fund</p>
                    <p className="text-xs text-blue-200">onealbuquerquefund.org</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-blue-200 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
