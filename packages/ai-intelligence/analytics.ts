declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA4_MEASUREMENT_ID = 'G-KTFKNGZCRJ';

export function trackPublicPageView(pageTitle: string, pagePath: string): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_title: pageTitle,
      page_path: pagePath,
      send_to: GA4_MEASUREMENT_ID,
    });
  }
}

export function trackPublicInteraction(
  actionName: string,
  category: 'navigation' | 'fundraising_cta' | 'volunteer_cta' | 'external_org_link' | 'social_link',
  label: string
): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', actionName, {
      event_category: category,
      event_label: label,
      send_to: GA4_MEASUREMENT_ID,
    });
  }
}
