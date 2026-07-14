import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { CookieConsent } from "./components/CookieConsent";
import { preloadCoefficientsActualisation } from "./lib/coefficientsActualisationService";
import { preloadCoefficientsRevalorisation } from "./lib/coefficientsRevalorisationService";
import { AppRoutes } from "./AppRoutes";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    preloadCoefficientsActualisation();
    preloadCoefficientsRevalorisation();
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AnalyticsProvider>
          <AppRoutes />
        </AnalyticsProvider>
        <CookieConsent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
