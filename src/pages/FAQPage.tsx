import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useState } from "react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_SECTIONS: { title: string; items: FAQItem[] }[] = [
  {
    title: "Comprendre la taxe foncière",
    items: [
      {
        question: "Qu'est-ce que la taxe foncière ?",
        answer: "La taxe foncière sur les propriétés bâties (TFPB) est un impôt local annuel dû par tout propriétaire ou usufruitier d'un bien immobilier bâti en France, au 1er janvier de l'année d'imposition (Art. 1415 CGI). Elle est calculée à partir de la Valeur Locative Cadastrale (VLC) du bien, multipliée par les taux votés par les collectivités locales.",
      },
      {
        question: "Qui paye la taxe foncière : le propriétaire ou le locataire ?",
        answer: "Uniquement le propriétaire (ou l'usufruitier). La taxe foncière n'est pas due par le locataire, contrairement à la taxe d'habitation. Le propriétaire bailleur ne peut pas légalement la refacturer à son locataire en tant que charge récupérable.",
      },
      {
        question: "Comment est calculée la taxe foncière ?",
        answer: "La taxe foncière = Revenu cadastral × Taux d'imposition global. Le revenu cadastral est la Valeur Locative Cadastrale (VLC) réduite de 50% d'abattement forfaitaire (Art. 1388 CGI). La VLC est un loyer théorique calculé selon des données de 1970, revalorisé chaque année. Le taux global est la somme des taux votés par la commune, l'intercommunalité, et les taxes additionnelles (TEOM, GEMAPI).",
      },
      {
        question: "Pourquoi ma taxe foncière augmente chaque année alors que rien n'a changé ?",
        answer: "La loi de finances applique chaque année un coefficient de revalorisation à toutes les valeurs locatives cadastrales, indexé sur l'inflation IPCH de novembre N-1. En 2025 : +3,9%. En 2023 : +7,1%. À cela s'ajoutent les éventuelles hausses de taux communaux. Cette hausse est mécanique et automatique, indépendante de l'évolution réelle de votre bien.",
      },
      {
        question: "Qu'est-ce que la Valeur Locative Cadastrale (VLC) ?",
        answer: "La VLC est le loyer annuel théorique que pourrait produire votre bien s'il était loué dans les conditions normales de 1970. Elle a été fixée lors de la révision générale cadastrale de 1970 et n'a jamais été fondamentalement recalculée depuis. Elle sert de base au calcul de la taxe foncière et de la TEOM.",
      },
      {
        question: "Qu'est-ce que le revenu cadastral sur mon avis de taxe foncière ?",
        answer: "Le revenu cadastral est la base nette d'imposition, égale à la VLC après abattement forfaitaire de 50% (Art. 1388 CGI). C'est le chiffre-clé sur votre avis : c'est lui qui est multiplié par le taux d'imposition pour donner votre cotisation. Si ce chiffre est trop élevé (à cause d'une erreur cadastrale), toute votre taxe est surévaluée.",
      },
      {
        question: "La taxe foncière s'applique-t-elle aux terrains ?",
        answer: "Les terrains non bâtis sont soumis à une taxe différente : la Taxe Foncière sur les Propriétés Non Bâties (TFPNB), régie par des règles distinctes. MaTaxeFoncière.fr couvre uniquement la TFPB (propriétés bâties).",
      },
    ],
  },
  {
    title: "Erreurs et contestation",
    items: [
      {
        question: "Est-il fréquent d'avoir une taxe foncière erronée ?",
        answer: "Selon les estimations issues de l'analyse des fichiers cadastraux, environ 30% des avis de taxe foncière contiennent au moins une erreur. Ces erreurs proviennent des mesures effectuées en 1970, jamais vérifiées depuis pour la plupart des biens : surfaces mal mesurées, catégories inadaptées, éléments de confort fictifs ou manquants.",
      },
      {
        question: "Quels sont les motifs les plus fréquents d'erreur dans la taxe foncière ?",
        answer: "Les 4 erreurs les plus courantes sont : (1) surface pondérée surévaluée — pièces comptées en double ou coefficients mal appliqués ; (2) mauvaise catégorie cadastrale — classement trop élevé par rapport à l'état réel du bien en 1970 ; (3) éléments de confort fictifs ou manquants — équipements comptabilisés qui n'existaient pas en 1970 ; (4) coefficient de situation erroné — nuisances réelles non prises en compte.",
      },
      {
        question: "Est-ce légal de contester sa taxe foncière ?",
        answer: "Tout à fait. La contestation est un droit fondamental du contribuable, garanti par l'article L.190 du Livre des Procédures Fiscales. Environ 500 000 réclamations contentieuses sont déposées chaque année auprès de l'administration fiscale française.",
      },
      {
        question: "Comment savoir si ma taxe foncière contient une erreur ?",
        answer: "Vous pouvez utiliser notre simulateur gratuit qui recalcule votre Valeur Locative Cadastrale selon la méthode officielle DGFIP et la compare à la base déclarée sur votre avis. Les signaux d'alerte courants sont : base d'imposition élevée par rapport à la surface réelle, augmentation brutale, catégorie cadastrale ne correspondant pas à l'état du bien.",
      },
      {
        question: "Combien peut-on économiser en cas d'erreur ?",
        answer: "En moyenne, les dossiers avec erreur détectée permettent d'économiser 352 € par an. La fourchette va de 150 € à 600 €+ selon l'ampleur de l'erreur. Ces économies se répètent chaque année puisque la correction est permanente dans les fichiers cadastraux.",
      },
      {
        question: "La correction cadastrale obtenue est-elle permanente ?",
        answer: "Oui. Une fois l'erreur corrigée dans la matrice cadastrale, elle l'est définitivement. Le propriétaire bénéficie d'une base d'imposition correcte pour toutes les années futures, sans démarche supplémentaire.",
      },
      {
        question: "Puis-je contester pour plusieurs biens immobiliers ?",
        answer: "Oui, sans limite. Chaque bien fait l'objet d'une analyse et d'un dossier de réclamation distincts.",
      },
    ],
  },
  {
    title: "Délais et procédure",
    items: [
      {
        question: "Jusqu'à quand peut-on contester sa taxe foncière ?",
        answer: "Vous pouvez contester jusqu'au 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF). Exemples : taxe foncière 2024 → délai 31/12/2025 ; taxe foncière 2025 → délai 31/12/2026 ; taxe foncière 2026 → délai 31/12/2027.",
      },
      {
        question: "Peut-on contester des taxes foncières des années précédentes ?",
        answer: "Oui, pour toutes les années dont le délai de réclamation n'est pas expiré. Si une même erreur cadastrale existe depuis plusieurs années, le dégrèvement peut être rétroactif et générer un remboursement significatif.",
      },
      {
        question: "Combien de temps l'administration a-t-elle pour répondre ?",
        answer: "L'administration dispose de 6 mois maximum pour instruire votre réclamation (Art. L.198 A LPF). En pratique, la plupart des réponses arrivent en 2 à 4 mois. Au-delà de 6 mois sans réponse, le silence vaut rejet implicite, ce qui ouvre la voie au recours juridictionnel.",
      },
      {
        question: "Comment déposer une réclamation contentieuse ?",
        answer: "Vous pouvez déposer votre réclamation par courrier recommandé avec accusé de réception au Service des Impôts des Particuliers (SIP) dont dépend votre bien, ou via votre espace personnel sur impots.gouv.fr. La réclamation doit identifier précisément l'erreur et citer les articles de loi applicables. Notre plateforme génère et transmet automatiquement ce dossier.",
      },
      {
        question: "Que se passe-t-il si la réclamation est rejetée ?",
        answer: "L'administration doit motiver son rejet. Vous pouvez alors saisir le tribunal administratif dans les 2 mois suivant la notification du rejet (Art. L.199 LPF). Le recours juridictionnel est gratuit mais plus complexe.",
      },
      {
        question: "Comment est versé le dégrèvement en cas de succès ?",
        answer: "L'administration procède à un remboursement par virement sur votre compte bancaire enregistré, ou impute l'excédent sur votre prochaine échéance fiscale. Des intérêts moratoires peuvent être versés en cas de délai anormalement long (Art. L.208 LPF).",
      },
    ],
  },
  {
    title: "Notre service",
    items: [
      {
        question: "Comment fonctionne MaTaxeFoncière.fr ?",
        answer: "Notre algorithme recalcule votre Valeur Locative Cadastrale selon la méthodologie officielle DGFIP, en récupérant automatiquement les données fiscales (taux communaux, coefficients d'actualisation, tarifs cadastraux). Il compare notre calcul avec la base déclarée sur votre avis. Si un écart significatif est détecté, nous générons automatiquement le dossier de réclamation.",
      },
      {
        question: "Combien coûte le service ?",
        answer: "L'analyse initiale est entièrement gratuite. Si une erreur est détectée et que vous souhaitez contester, notre commission est de 30% du montant effectivement remboursé par l'administration, uniquement en cas de succès. Si la réclamation est rejetée, vous ne payez rien.",
      },
      {
        question: "Quels documents dois-je fournir ?",
        answer: "Pour l'analyse : votre avis de taxe foncière (PDF ou photo lisible). Optionnellement, le DPE (Diagnostic de Performance Énergétique) enrichit l'analyse. Pour la contestation, nous générons la liste des pièces justificatives à joindre selon votre situation spécifique.",
      },
      {
        question: "Mes données personnelles sont-elles sécurisées ?",
        answer: "Toutes les données sont chiffrées en transit (TLS) et au repos, stockées sur des serveurs en Union Européenne, conformément au RGPD. Aucune donnée n'est transmise à l'administration fiscale sans mandat signé par vous.",
      },
      {
        question: "Combien de temps prend l'analyse ?",
        answer: "L'analyse initiale est instantanée (moins de 5 minutes). Si une contestation est justifiée, la génération du dossier complet prend quelques minutes supplémentaires. Le délai de réponse de l'administration est ensuite de 2 à 6 mois.",
      },
    ],
  },
  {
    title: "Exonérations et cas particuliers",
    items: [
      {
        question: "Existe-t-il des exonérations de taxe foncière ?",
        answer: "Oui, plusieurs catégories : exonération 2 ans pour constructions neuves (Art. 1383 CGI) ; exonération pour rénovation énergétique de 50 à 100% sur 3 ans (Art. 1383-0 B CGI) ; exonération totale pour les propriétaires de plus de 75 ans sous conditions de revenus (Art. 1390 CGI) ; exonération pour bénéficiaires ASPA ou ASI ; exonération pour logements sociaux (15-25 ans). Voir notre guide hub exonération pour le détail des 8 cas.",
      },
      {
        question: "À quel âge ne paye-t-on plus la taxe foncière ?",
        answer: "À partir de 75 ans révolus au 1er janvier de l'année d'imposition, sous condition que le RFR ne dépasse pas les plafonds de l'art. 1417-I CGI. L'exonération est totale et porte sur la résidence principale (Art. 1391 CGI). Entre 65 et 75 ans, dégrèvement automatique de 100 € sous les mêmes plafonds.",
      },
      {
        question: "Comment demander une exonération de taxe foncière ?",
        answer: "Pour une construction neuve : déposez le formulaire H1 ou H2 dans les 90 jours suivant l'achèvement. Pour la rénovation énergétique : déclaration au centre des impôts avant le 1er janvier de la première année avec factures. Pour une exonération personnelle (âge, ASPA, AAH) : généralement automatique ; sinon, réclamation au SIP avec justificatifs.",
      },
      {
        question: "Quelle différence entre exonération et dégrèvement ?",
        answer: "L'exonération supprime l'impôt avant l'émission de l'avis en raison d'un statut (âge, ASPA, construction neuve). Le dégrèvement est une réduction ou un remboursement accordé après l'émission de l'avis, soit de plein droit (vacance, plafonnement à 50 % des revenus, perte de récolte), soit suite à une réclamation contentieuse acceptée.",
      },
      {
        question: "Comment obtenir un dégrèvement de taxe foncière ?",
        answer: "Selon le motif : vacance d'un logement locatif (Art. 1389 CGI) ; plafonnement à 50 % des revenus (Art. 1391 B ter CGI, formulaire 2041-DPTF-SD) ; erreur de calcul (réclamation contentieuse motivée). Toutes les demandes sont à adresser au Service des Impôts des Particuliers du lieu du bien avant le 31 décembre de l'année suivant la mise en recouvrement.",
      },
      {
        question: "La TEOM peut-elle aussi être contestée ?",
        answer: "Oui. La TEOM (Taxe d'Enlèvement des Ordures Ménagères) est calculée sur la même base VLC. Si la VLC est erronée, la TEOM est également surévaluée. De plus, la TEOM peut être contestée si le service d'enlèvement n'est pas effectivement rendu à l'immeuble (Art. 1521 CGI).",
      },
      {
        question: "Qu'est-ce que la taxe sur les logements vacants (TLV) ?",
        answer: "La TLV (Art. 232 CGI) est une taxe annuelle sur les logements volontairement inoccupés depuis plus d'un an dans les zones tendues. Son taux est de 17% la première année, 34% les suivantes. Elle est contestable si le logement n'est pas réellement vacant ou si des motifs d'exonération existent.",
      },
      {
        question: "Propriétaire bailleur : puis-je répercuter la taxe foncière sur mon locataire ?",
        answer: "Non, la taxe foncière n'est pas une charge récupérable sur le locataire, sauf pour la TEOM dans certains cas (logement non meublé). Seule la TEOM peut être refacturée dans les charges locatives récupérables (Décret du 26 août 1987).",
      },
    ],
  },
];

const allFAQItems = FAQ_SECTIONS.flatMap((s) => s.items);

function FAQAccordionItem({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-4 text-left bg-card hover:bg-secondary/30 transition-colors"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="font-medium text-foreground pr-4">{item.question}</span>
        <ChevronDown className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && (
        <div className="p-4 bg-background border-t border-border">
          <p className="text-muted-foreground leading-relaxed">{item.answer}</p>
        </div>
      )}
    </div>
  );
}

export default function FAQPage() {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggle = (key: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        title="FAQ Taxe Foncière — Toutes vos Questions et Réponses"
        description="30 questions-réponses sur la taxe foncière : calcul, contestation, délais légaux, exonérations, TEOM et procédure de réclamation auprès du SIP."
      />
      <SchemaOrg type="FAQPage" data={{ items: allFAQItems }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "FAQ", url: `${DOMAIN}/faq` },
        ],
      }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[{ label: "FAQ" }]} />

          <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Foire aux Questions — Taxe Foncière
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Toutes les réponses sur la contestation, le calcul, les délais et les exonérations de taxe foncière.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 mb-10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-foreground">Votre taxe foncière est-elle correcte ?</p>
              <p className="text-sm text-muted-foreground">30% des avis contiennent une erreur. Vérifiez gratuitement en 5 minutes.</p>
            </div>
            <Button variant="success" asChild className="flex-shrink-0">
              <Link to="/taxe-fonciere">
                Vérifier gratuitement
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>

          <div className="space-y-10">
            {FAQ_SECTIONS.map((section) => (
              <section key={section.title}>
                <h2 className="text-2xl font-bold text-foreground mb-4 pb-2 border-b border-border">
                  {section.title}
                </h2>
                <div className="space-y-3">
                  {section.items.map((item) => {
                    const key = `${section.title}-${item.question}`;
                    return (
                      <FAQAccordionItem
                        key={key}
                        item={item}
                        isOpen={openItems.has(key)}
                        onToggle={() => toggle(key)}
                      />
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-16 bg-gradient-to-r from-primary/10 to-success/10 border border-primary/20 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-3">
              Votre question n'est pas dans la liste ?
            </h2>
            <p className="text-muted-foreground mb-6">
              Contactez notre équipe ou lancez une analyse gratuite pour voir si votre taxe foncière est correcte.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="success" asChild>
                <Link to="/taxe-fonciere">
                  Analyser ma taxe
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/contact">Contacter l'équipe</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
