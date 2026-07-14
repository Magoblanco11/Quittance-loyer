import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initGA4, trackPageView } from '@/lib/analyticsService';

interface AnalyticsProviderProps {
  children: React.ReactNode;
  measurementId?: string;
}

/**
 * Analytics Provider Component
 * Wraps the app to provide automatic page view tracking
 * 
 * Usage:
 * <AnalyticsProvider measurementId="G-XXXXXXXXXX">
 *   <App />
 * </AnalyticsProvider>
 */
export const AnalyticsProvider = ({ children, measurementId }: AnalyticsProviderProps) => {
  const location = useLocation();

  // Initialize GA4 on mount
  useEffect(() => {
    initGA4(measurementId);
  }, [measurementId]);

  // Track page views on route change
  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location]);

  return <>{children}</>;
};

export default AnalyticsProvider;
