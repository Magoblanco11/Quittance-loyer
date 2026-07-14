// Google Analytics 4 Service
// Configure GA_MEASUREMENT_ID in your environment or replace the placeholder

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-NZSKCF0M0R';

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

let isInitialized = false;

/**
 * Check if user has accepted cookies
 */
const hasConsentedToCookies = (): boolean => {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('cookie_consent') === 'accepted';
};

/**
 * Initialize Google Analytics 4
 */
export const initGA4 = (measurementId?: string): void => {
  if (isInitialized || typeof window === 'undefined') return;
  
  // Don't initialize without cookie consent
  if (!hasConsentedToCookies()) {
    console.log('[Analytics] GA4 blocked - cookie consent not given');
    return;
  }
  
  const id = measurementId || GA_MEASUREMENT_ID;
  
  // Don't initialize with placeholder
  if (id === 'G-XXXXXXXXXX') {
    console.log('[Analytics] GA4 not configured - using placeholder ID');
    return;
  }

  // Create script element for gtag.js
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);

  // Initialize dataLayer and gtag function
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: any[]) {
    window.dataLayer.push(args);
  };

  window.gtag('js', new Date());
  window.gtag('config', id, {
    send_page_view: false, // We'll handle page views manually
  });

  isInitialized = true;
  console.log('[Analytics] GA4 initialized with ID:', id);
};

/**
 * Track a page view
 */
export const trackPageView = (path: string, title?: string): void => {
  if (typeof window === 'undefined' || !window.gtag) {
    console.log('[Analytics] Page view (not sent):', path);
    return;
  }

  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
  });
  
  console.log('[Analytics] Page view:', path);
};

/**
 * Track a custom event
 */
export const trackEvent = (
  eventName: string,
  params?: Record<string, any>
): void => {
  if (typeof window === 'undefined' || !window.gtag) {
    console.log('[Analytics] Event (not sent):', eventName, params);
    return;
  }

  window.gtag('event', eventName, params);
  console.log('[Analytics] Event:', eventName, params);
};

// ============ Predefined Event Trackers ============

/**
 * Track when user starts a property tax analysis
 */
export const trackAnalysisStarted = (propertyType?: 'habitation' | 'professionnel'): void => {
  trackEvent('analysis_started', {
    property_type: propertyType,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Track when user submits their email
 */
export const trackEmailSubmitted = (source?: string): void => {
  trackEvent('email_submitted', {
    source: source || 'unknown',
    timestamp: new Date().toISOString(),
  });
};

/**
 * Track when user verifies their email
 */
export const trackEmailVerified = (): void => {
  trackEvent('email_verified', {
    timestamp: new Date().toISOString(),
  });
};

/**
 * Track when DPE is found
 */
export const trackDPEFound = (method: 'automatic' | 'manual'): void => {
  trackEvent('dpe_found', {
    method,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Track when user signs the mandate
 */
export const trackMandateSigned = (potentialSavings?: number): void => {
  trackEvent('mandate_signed', {
    potential_savings: potentialSavings,
    currency: 'EUR',
    timestamp: new Date().toISOString(),
  });
};

/**
 * Track when user starts the contestation process
 */
export const trackContestationStarted = (dossierId?: string): void => {
  trackEvent('contestation_started', {
    dossier_id: dossierId,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Track when user accepts the contestation
 */
export const trackContestationAccepted = (dossierId?: string, potentialSavings?: number): void => {
  trackEvent('contestation_accepted', {
    dossier_id: dossierId,
    potential_savings: potentialSavings,
    currency: 'EUR',
    timestamp: new Date().toISOString(),
  });
};

/**
 * Track B2B contact form submission
 */
export const trackB2BContact = (company?: string): void => {
  trackEvent('b2b_contact', {
    company,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Track PDF download
 */
export const trackPDFDownload = (documentType: string): void => {
  trackEvent('pdf_download', {
    document_type: documentType,
    timestamp: new Date().toISOString(),
  });
};
