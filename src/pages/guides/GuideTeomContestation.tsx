import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, AlertTriangle, CheckCircle2, Scale, Calculator } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "La TEOM est-elle obligatoire pour tous les propriétaires ?",
    answer: "La TEOM est due par tout propriétaire d'un bien situé dans une commune ou un EPCI ayant institué ce service. Cependant, l'article 1521 du CGI prévoit que la taxe n'est due que si l'immeuble est desservi par le service de collecte. Les immeubles situés à l'écart de tout point de collecte ou disposant d'un mode de traitement conventionné propre peuvent être exonérés."
  },
  {
    question: "Peut-on contester la TEOM indépendamment de la taxe foncière ?",
    answer: "Oui. La TEOM peut faire l'objet d'une réclamation séparée ou conjointe avec la taxe foncière. Si le motif de contestation est l'absence de desserte (Art. 1521 CGI), il est distinct d'une erreur de base VLC et peut être traité indépendamment. Si le motif est une VLC erronée, les deux contestations seront généralement traitées ensemble car elles partagent la même base."
  },
  {
    question: "Mon bien est en zone industrielle avec un contrat de collecte propre — suis-je exonéré de TEOM ?",
    answer: "Potentiellement oui, mais cela dépend des conditions exactes de votre situation. L'article 1521 II du CGI prévoit que les propriétés non desservies par le service d'enlèvement sont exonérées. Pour les locaux professionnels disposant d'un contrat de traitement propre des déchets, une démarche de réclamation est recevable, mais elle nécessite de justifier l'absence effective de bénéfice du service public."
  },
  {
    question: "Le dégrèvement TEOM est-il versé en même temps que le dégrèvement de taxe foncière ?",
    answer: "Oui, lorsque les deux réclamations sont traitées conjointement (motif commun : erreur de VLC), le dégrèvement global comprend la part taxe foncière et la part TEOM. L'administration calcule le trop-perçu sur chacune des taxes séparément et les additionne dans un seul avis de dégrèvement. Le remboursement est effectué en une seule fois."
  }
];

export default function GuideTeomContestation() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="TEOM Trop Élevée : Comment Contester la Taxe sur les Ordures Ménagères"
        description="Guide complet pour contester la TEOM (Taxe d'Enlèvement des Ordures Ménagères) : motifs légaux, procédure, délais et exemples de situations contestables."
      />
      <SchemaOrg type="Article" data={{
        headline: "TEOM Trop Élevée : Comment Contester la Taxe d'Enlèvement des Ordures Ménagères",
        datePublished: "2026-05-21",
        dateModified: "2026-05-21",
        url: `${DOMAIN}/guide/teom-contestation`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Contester la TEOM", url: `${DOMAIN}/guide/teom-contestation` }
        ]
      }} />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides", href: "/guide/contester-taxe-fonciere" },
            { label: "Contester la TEOM" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              TEOM Trop Élevée : Comment Contester la Taxe d'Enlèvement des Ordures Ménagères
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La Taxe d'Enlèvement des Ordures Ménagères (TEOM) est souvent méconnue des propriétaires, qui la confondent avec la redevance ou la considèrent comme une taxe accessoire sans enjeu. Pourtant, elle <strong>représente 10 à 20% du montant total de la taxe foncière</strong> et peut être contestée pour plusieurs motifs légaux distincts.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Calculator className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Vérifiez si votre TEOM est correctement calculée</p>
                  <p className="text-muted-foreground text-sm mb-3">Notre simulateur analyse votre base d'imposition et détecte les anomalies TEOM comme les anomalies de taxe foncière — en une seule analyse gratuite.</p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Analyser gratuitement <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Qu'est-ce que la TEOM ?
            </h2>
            <p className="text-muted-foreground mb-4">
              La Taxe d'Enlèvement des Ordures Ménagères est une taxe locale perçue au profit des communes ou des établissements publics de coopération intercommunale (EPCI) qui assurent la collecte et le traitement des déchets ménagers. Son fondement juridique est inscrit aux articles 1520 à 1526 du Code général des impôts (CGI).
            </p>
            <p className="text-muted-foreground mb-4">
              Elle est calculée selon la même mécanique que la taxe foncière sur les propriétés bâties : la base d'imposition est la valeur locative cadastrale (VLC) diminuée de l'abattement de 50% (revenu cadastral), et le taux est voté chaque année par la collectivité gestionnaire du service.
            </p>
            <p className="text-muted-foreground mb-6">
              Les taux TEOM varient considérablement selon les communes et les EPCI : les fourchettes nationales observées s'étendent de 5% à plus de 20%, avec une médiane autour de 10%. Ces taux sont publiés chaque année et accessibles en open data sur le portail DGFiP.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Pourquoi votre TEOM peut être trop élevée
            </h2>
            <p className="text-muted-foreground mb-4">
              Il existe plusieurs motifs distincts pouvant justifier une contestation de la TEOM :
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Motif 1 : VLC erronée — le plus fréquent
            </h3>
            <p className="text-muted-foreground mb-4">
              La TEOM étant calculée sur la même base que la taxe foncière, toute erreur dans la valeur locative cadastrale se répercute automatiquement sur la TEOM. Une surface pondérée surévaluée ou une catégorie cadastrale incorrecte entraîne non seulement une taxe foncière trop élevée, mais aussi une TEOM surévaluée dans la même proportion. Le dégrèvement obtenu lors d'une contestation comprend donc à la fois la part taxe foncière et la part TEOM.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Motif 2 : Service non rendu (Art. 1521 CGI)
            </h3>
            <p className="text-muted-foreground mb-4">
              L'article 1521 du CGI pose un principe fondamental : <strong>la TEOM n'est due que si le service d'enlèvement des ordures ménagères bénéficie effectivement à l'immeuble</strong>. Si votre bien est situé hors de la zone de collecte, ou si la collecte ne passe pas à une distance raisonnable, vous pouvez contester la TEOM indépendamment de toute question de base VLC.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Motif 3 : Exonération non appliquée
            </h3>
            <p className="text-muted-foreground mb-4">
              Certaines catégories de locaux peuvent être exonérées de TEOM par délibération de la collectivité. Les locaux industriels disposant de conventions de traitement propre des déchets, certains établissements agricoles, ou les constructions neuves dans certaines communes peuvent bénéficier d'exonérations que l'administration n'a pas nécessairement appliquées automatiquement.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Motif 4 : Taux disproportionné par rapport au coût du service
            </h3>
            <p className="text-muted-foreground mb-4">
              Ce motif est rare et complexe à mettre en œuvre. La jurisprudence des cours administratives d'appel (CAA) et du Conseil d'État (CE) reconnaît que la TEOM doit couvrir les dépenses du service, sans excéder de façon manifeste ce coût. En pratique, ce motif nécessite une analyse des budgets communaux et une argumentation technique avancée.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              L'argument juridique : le service doit bénéficier à l'immeuble
            </h2>
            <p className="text-muted-foreground mb-4">
              L'article 1521 CGI est clair sur ce point : la TEOM est instituée pour <em>"contribuer aux dépenses du service d'enlèvement des ordures, ménagères, et à ce titre due par les propriétaires des immeubles desservis par ce service"</em>. La notion de "desservi" est centrale.
            </p>
            <p className="text-muted-foreground mb-4">
              La jurisprudence administrative a précisé les contours de cette notion. Les immeubles situés à plus de 200 mètres d'un point de collecte peuvent légitimement contester la TEOM. Les locaux professionnels ayant souscrit une convention de collecte privée ont également des arguments recevables.
            </p>
            <p className="text-muted-foreground mb-6">
              Ces arguments sont distincts de la question de la VLC et s'appuient sur des faits matériels (distance du point de collecte, existence d'un contrat alternatif) plutôt que sur des données cadastrales.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">TEOM ≠ Redevance d'enlèvement des ordures ménagères</p>
                  <p className="text-muted-foreground text-sm">La TEOM est une taxe (perçue par l'administration fiscale via l'avis de taxe foncière). La REOM est une redevance (facturée directement par la collectivité en fonction de l'utilisation du service). Certaines communes ont opté pour la REOM et n'appliquent donc pas de TEOM. Vérifiez sur votre avis quelle taxe est applicable dans votre commune.</p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              La procédure de contestation TEOM
            </h2>
            <p className="text-muted-foreground mb-4">
              La procédure de contestation de la TEOM est identique à celle de la taxe foncière. Elle repose sur l'article L.190 du LPF (droit à réclamation contentieuse) et doit respecter le délai de l'article R*. 196-2 LPF : <strong>31 décembre de l'année N+1</strong> suivant la mise en recouvrement de l'avis.
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Si le motif est une VLC erronée : déposer une réclamation conjointe taxe foncière + TEOM en une seule démarche",
                "Si le motif est l'absence de desserte (Art. 1521 CGI) : produire les preuves factuelles (distance au point de collecte, photos, plan de situation)",
                "Dans tous les cas : respecter le délai du 31 décembre N+1 et conserver la preuve de dépôt",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les montants en jeu
            </h2>
            <p className="text-muted-foreground mb-4">
              Pour illustrer l'impact financier d'une erreur de VLC sur la TEOM, prenons un exemple représentatif. Imaginons un bien avec une VLC surévaluée de 20%, dans une commune avec un taux TEOM de 10% :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "VLC déclarée erronée : 4 000 € → Revenu cadastral : 2 000 € → TEOM : 200 €/an",
                "VLC correcte après rectification : 3 200 € → Revenu cadastral : 1 600 € → TEOM corrigée : 160 €/an",
                "Économie TEOM : 40 €/an — s'ajoutant à l'économie sur la taxe foncière principale",
                "Sur 2 années non prescrites : 80 € de dégrèvement TEOM cumulé",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <Scale className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              Le dégrèvement TEOM s'additionne au dégrèvement de taxe foncière, augmentant d'autant le remboursement total obtenu. Ne négliger aucune des deux composantes lors d'une réclamation.
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">Le calcul exact nécessite une expertise technique</h3>
              <p className="text-muted-foreground mb-4">Vérifiez gratuitement avec notre simulateur — il analyse votre taxe foncière et votre TEOM en une seule démarche.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/taxe-fonciere">
                  <Button size="lg" className="gap-2">
                    Vérifier ma taxe foncière <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/teom">
                  <Button size="lg" variant="outline" className="gap-2">
                    Vérifier ma TEOM <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Questions fréquentes sur la TEOM
            </h2>

            <div className="space-y-6 mb-8">
              {faqItems.map((faq, i) => (
                <div key={i} className="border border-border rounded-lg p-5">
                  <h3 className="font-semibold text-foreground mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground text-sm">{faq.answer}</p>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Articles connexes
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Comment Lire son Avis de Taxe Foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
                { title: "Délais pour Contester sa Taxe Foncière", href: "/guide/delais-contestation-taxe-fonciere" },
                { title: "Taxe Foncière sur Propriétés Bâties", href: "/guide/taxe-fonciere-proprietes-baties" },
                { title: "Résultats d'une Contestation", href: "/guide/resultats-contestation" },
              ].map((link) => (
                <Link key={link.href} to={link.href} className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors">
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground font-medium">{link.title}</span>
                </Link>
              ))}
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
