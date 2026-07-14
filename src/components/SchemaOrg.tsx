import { useEffect } from "react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

type SchemaType = "Organization" | "FAQPage" | "Service" | "WebApplication" | "Article" | "BreadcrumbList" | "HowTo" | "FinancialService";

interface SchemaOrgProps {
  type: SchemaType;
  data?: Record<string, unknown>;
}

const getOrganizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "MaTaxeFoncière.fr",
  "url": DOMAIN,
  "logo": `${DOMAIN}/logo.png`,
  "description": "Plateforme française d'audit et de contestation de taxe foncière",
  "areaServed": { "@type": "Country", "name": "France" },
  "sameAs": [
    "https://twitter.com/MaTaxeFonciere",
    "https://www.linkedin.com/company/ma-taxe-fonciere"
  ],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "availableLanguage": "French"
  }
});

const getFAQSchema = (items: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": items.map(item => ({
    "@type": "Question",
    "name": item.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": item.answer
    }
  }))
});

const getServiceSchema = (data?: Record<string, unknown>) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  "serviceType": data?.serviceType || "Audit de taxe foncière",
  "provider": getOrganizationSchema(),
  "areaServed": { "@type": "Country", "name": "France" },
  "description": data?.description || "Service d'audit et de contestation de taxe foncière",
  "name": data?.name || "Contestation de taxe foncière",
  ...data
});

const getWebApplicationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Simulateur de Valeur Locative Cadastrale",
  "url": `${DOMAIN}/taxe-fonciere`,
  "applicationCategory": "FinanceApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "EUR"
  },
  "description": "Recalculez votre valeur locative cadastrale 1970 selon la méthode officielle DGFIP"
});

const getBreadcrumbSchema = (items: { name: string; url: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, i) => ({
    "@type": "ListItem",
    "position": i + 1,
    "name": item.name,
    "item": item.url
  }))
});

const getArticleSchema = (data?: Record<string, unknown>) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  "publisher": getOrganizationSchema(),
  "inLanguage": "fr-FR",
  ...data
});

const getHowToSchema = (data?: Record<string, unknown>) => ({
  "@context": "https://schema.org",
  "@type": "HowTo",
  "inLanguage": "fr-FR",
  ...data
});

const getFinancialServiceSchema = () => ({
  "@context": "https://schema.org",
  "@type": "FinancialService",
  "name": "MaTaxeFoncière.fr",
  "url": DOMAIN,
  "logo": `${DOMAIN}/logo.png`,
  "description": "Service français d'audit et de contestation de taxe foncière. Nous recalculons votre Valeur Locative Cadastrale 1970 selon la méthode officielle DGFIP et soumettons les réclamations au Service des Impôts des Particuliers.",
  "areaServed": { "@type": "Country", "name": "France" },
  "serviceType": "Contestation de taxe foncière",
  "priceRange": "Commission 30% du remboursement obtenu",
  "inLanguage": "fr-FR",
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Services de contestation fiscale",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Contestation taxe foncière",
          "description": "Recalcul VLC 1970 et réclamation auprès du SIP"
        },
        "price": "0",
        "priceCurrency": "EUR",
        "description": "Gratuit — commission 30% uniquement si succès"
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Exonération rénovation énergétique",
          "description": "Art. 1383-0 B CGI — exonération 50% à 100% sur 3 ans"
        },
        "price": "0",
        "priceCurrency": "EUR",
        "description": "Commission 20% de l'économie totale sur 3 ans"
      }
    ]
  }
  // NOTE: no `aggregateRating` here. Google's review-snippet policy and French
  // rules on misleading commercial practices require it to reflect genuine,
  // verifiable reviews collected by the site. We have no verified review dataset
  // yet, so emitting a hardcoded score (previously 4.9/127) risked a manual
  // action. Reinstate only when wired to a real source (reviews table, Google
  // Business / Trustpilot feed).
});

export const SchemaOrg = ({ type, data }: SchemaOrgProps) => {
  useEffect(() => {
    let schema: Record<string, unknown>;

    switch (type) {
      case "Organization":
        schema = getOrganizationSchema();
        break;
      case "FAQPage":
        schema = getFAQSchema((data?.items as { question: string; answer: string }[]) || []);
        break;
      case "Service":
        schema = getServiceSchema(data);
        break;
      case "WebApplication":
        schema = getWebApplicationSchema();
        break;
      case "BreadcrumbList":
        schema = getBreadcrumbSchema((data?.items as { name: string; url: string }[]) || []);
        break;
      case "Article":
        schema = getArticleSchema(data);
        break;
      case "HowTo":
        schema = getHowToSchema(data);
        break;
      case "FinancialService":
        schema = getFinancialServiceSchema();
        break;
      default:
        return;
    }

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    script.dataset.schemaType = type;
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [type, data]);

  return null;
};
