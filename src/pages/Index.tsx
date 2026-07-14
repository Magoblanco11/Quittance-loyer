import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { TrustBar } from "@/components/TrustBar";
import { HowItWorks } from "@/components/HowItWorks";
import { WhyErrors } from "@/components/WhyErrors";
import { SocialProof } from "@/components/SocialProof";
import { ComparisonTable } from "@/components/ComparisonTable";
import { FAQ } from "@/components/FAQ";

import { Footer } from "@/components/Footer";
import { FinalCTA } from "@/components/FinalCTA";
import { StickyMobileCTA } from "@/components/StickyMobileCTA";
import { UrgencyBanner } from "@/components/UrgencyBanner";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";

const faqItems = [
  { question: "Que se passe-t-il si ma contestation est refusée ?", answer: "Vous ne payez rien. Notre commission s'applique uniquement en cas de succès, c'est-à-dire si vous obtenez un remboursement ou une réduction de votre taxe foncière." },
  { question: "Est-ce légal de contester sa taxe foncière ?", answer: "Tout à fait. La contestation de la taxe foncière est un droit prévu par le Livre des Procédures Fiscales. Vous disposez d'un délai de réclamation jusqu'au 31 décembre de l'année suivant la mise en recouvrement." },
  { question: "Mes données sont-elles sécurisées ?", answer: "Vos données sont chiffrées en transit et au repos, stockées sur des serveurs en Union Européenne, et nous sommes conformes au RGPD. Nous ne partageons jamais vos informations avec des tiers." },
  { question: "Comment savez-vous si ma taxe foncière est trop élevée ?", answer: "Nous recalculons votre Valeur Locative Cadastrale 1970 selon la méthodologie officielle de la DGFIP. En comparant notre calcul avec les données de votre avis d'imposition, nous détectons les écarts potentiels." },
  { question: "Quels documents dois-je fournir ?", answer: "Pour une analyse complète, nous avons besoin de votre avis de taxe foncière (PDF ou photo lisible). Optionnellement, le DPE de votre bien nous permet d'affiner l'analyse." },
  { question: "Combien de temps dure le processus complet ?", answer: "L'analyse initiale est instantanée. Si une contestation est justifiée, le délai de réponse de l'administration fiscale varie généralement de 2 à 6 mois." },
  { question: "Puis-je contester pour plusieurs biens immobiliers ?", answer: "Oui, vous pouvez analyser et contester la taxe foncière de plusieurs propriétés. Chaque bien fait l'objet d'une analyse séparée avec un rapport dédié." },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        title="Taxe Foncière : vérifiez si vous payez trop"
        description="30% des avis de taxe foncière contiennent des erreurs. Vérifiez gratuitement si vous payez trop et contestez automatiquement. Audit en 5 minutes."
      />
      <SchemaOrg type="Organization" />
      <SchemaOrg type="FinancialService" />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />
      <UrgencyBanner />
      <main>
        <Hero />
        <TrustBar />
        <WhyErrors />
        <HowItWorks />
        <SocialProof />
        <ComparisonTable />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
      <StickyMobileCTA />
    </div>
  );
};

export default Index;
