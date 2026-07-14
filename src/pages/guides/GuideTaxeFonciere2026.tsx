import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  FileText,
  Calculator,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Euro,
  Shield,
} from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "De combien augmente la taxe foncière en 2026 ?",
    answer:
      "Le taux de revalorisation forfaitaire des valeurs locatives cadastrales est fixé chaque année par la loi de finances. Pour 2026, il s'applique sur la base des valeurs 2025 déjà revalorisées de +3,9%. S'y ajoutent les hausses des taux votés localement par les communes et intercommunalités.",
  },
  {
    question: "Comment contester sa taxe foncière 2026 ?",
    answer:
      "Vous devez adresser une réclamation contentieuse au centre des finances publiques dont dépend votre bien, avant le 31 décembre 2027. La réclamation doit identifier l'erreur (surface, catégorie cadastrale, éléments de confort) et joindre les pièces justificatives. Notre plateforme automatise entièrement cette démarche.",
  },
  {
    question: "Qui peut bénéficier d'une exonération de taxe foncière en 2026 ?",
    answer:
      "Plusieurs catégories de contribuables peuvent bénéficier d'exonérations totales ou partielles : personnes âgées de plus de 75 ans sous conditions de revenus, bénéficiaires de l'ASPA ou de l'ASI, propriétaires de logements neufs (2 ans), titulaires de la MTP. Les travaux de rénovation énergétique peuvent également ouvrir droit à une exonération temporaire (Art. 1383-0 B CGI).",
  },
  {
    question: "Quel est le délai pour contester ma taxe foncière 2026 ?",
    answer:
      "Pour la taxe foncière émise en 2026, la date limite de réclamation est le 31 décembre 2027, conformément à l'article R*. 196-2 du Livre des Procédures Fiscales.",
  },
  {
    question: "La valeur locative cadastrale change-t-elle en 2026 ?",
    answer:
      "Oui. Chaque année, les valeurs locatives cadastrales sont revalorisées par un coefficient forfaitaire fixé en loi de finances (inflation IPCH de novembre N-1). La base cadastrale de votre bien est donc différente chaque année, même si aucun travaux n'a été réalisé. C'est cette base multipliée par le taux communal qui donne la taxe foncière brute.",
  },
  {
    question: "30% des avis de taxe foncière contiennent des erreurs : est-ce vrai ?",
    answer:
      "C'est une estimation issue de l'analyse des fichiers cadastraux. Les erreurs proviennent des mesures effectuées en 1970, jamais vérifiées depuis pour la plupart des biens. Surfaces mal mesurées, catégories inadaptées, éléments de confort fictifs ou oubliés : ces anomalies se cumulent et se répercutent chaque année sur votre avis d'imposition.",
  },
];

export default function GuideTaxeFonciere2026() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Taxe Foncière 2026 : Hausse, Calcul et Comment Payer Moins — Guide Complet"
        description="Taxe foncière 2026 : taux de revalorisation, simulation de calcul, erreurs fréquentes et procédure de contestation. Vérifiez gratuitement si vous payez trop."
      />
      <SchemaOrg
        type="Article"
        data={{
          headline:
            "Taxe Foncière 2026 : Hausse, Calcul et Comment Payer Moins — Guide Complet",
          datePublished: "2026-05-19",
          dateModified: "2026-05-19",
          url: `${DOMAIN}/guide/taxe-fonciere-2026`,
          author: { "@type": "Organization", name: "MaTaxeFoncière.fr" },
        }}
      />
      <SchemaOrg
        type="FAQPage"
        data={{ items: faqItems }}
      />
      <SchemaOrg
        type="HowTo"
        data={{
          name: "Comment contester sa taxe foncière 2026",
          description:
            "Procédure étape par étape pour contester votre taxe foncière 2026 et obtenir un remboursement.",
          totalTime: "PT30M",
          estimatedCost: { "@type": "MonetaryAmount", currency: "EUR", value: "0" },
          step: [
            {
              "@type": "HowToStep",
              position: 1,
              name: "Analyser votre avis d'imposition",
              text: "Repérez la base d'imposition (revenu cadastral) et vérifiez les caractéristiques de votre bien : surface pondérée, catégorie cadastrale, éléments de confort.",
            },
            {
              "@type": "HowToStep",
              position: 2,
              name: "Identifier les erreurs cadastrales",
              text: "Comparez les données de l'administration avec la réalité physique de votre bien : surface réelle, état en 1970, équipements présents à l'époque.",
            },
            {
              "@type": "HowToStep",
              position: 3,
              name: "Constituer le dossier de réclamation",
              text: "Rassemblez les justificatifs (DPE, plans, acte de vente) et rédigez votre réclamation en mentionnant les articles L.190 et R*.196-2 du LPF.",
            },
            {
              "@type": "HowToStep",
              position: 4,
              name: "Déposer la réclamation avant le 31 décembre 2027",
              text: "Envoyez votre dossier par courrier recommandé ou via impots.gouv.fr. L'administration dispose de 6 mois pour répondre.",
            },
          ],
        }}
      />
      <SchemaOrg
        type="BreadcrumbList"
        data={{
          items: [
            { name: "Accueil", url: DOMAIN },
            { name: "Guides", url: `${DOMAIN}/guides` },
            { name: "Taxe foncière 2026", url: `${DOMAIN}/guide/taxe-fonciere-2026` },
          ],
        }}
      />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb
            items={[{ label: "Guides" }, { label: "Taxe foncière 2026" }]}
          />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Taxe Foncière 2026 : Tout Comprendre sur les Hausses et Comment
              Payer Moins
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La taxe foncière 2026 arrive. Après des années de hausses
              successives (+31,4% en 10 ans),{" "}
              <strong>
                des millions de propriétaires français paient encore trop
              </strong>{" "}
              à cause d'erreurs cadastrales non corrigées. Ce guide vous explique
              ce qui change en 2026, comment est calculé votre impôt, et surtout
              comment obtenir une réduction légalement.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Calculator className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">
                    Vérifiez gratuitement votre taxe foncière 2026
                  </p>
                  <p className="text-muted-foreground text-sm mb-3">
                    Notre simulateur recalcule votre valeur locative cadastrale
                    selon la méthode officielle DGFIP et détecte les erreurs en 5
                    minutes.
                  </p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Lancer l'analyse gratuite{" "}
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Chiffres clés */}
            <div className="grid md:grid-cols-3 gap-4 mb-10">
              {[
                {
                  icon: TrendingUp,
                  title: "+31,4%",
                  desc: "hausse de la taxe foncière en 10 ans",
                },
                {
                  icon: AlertTriangle,
                  title: "30%",
                  desc: "des avis contiennent une erreur cadastrale",
                },
                {
                  icon: Euro,
                  title: "352€",
                  desc: "économie moyenne obtenue après contestation",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="bg-card border border-border rounded-lg p-4 text-center"
                >
                  <item.icon className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground">
                    {item.title}
                  </p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Section 1 */}
            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Le taux de revalorisation 2026 et son impact sur votre avis
            </h2>
            <p className="text-muted-foreground mb-4">
              Chaque année, la loi de finances fixe un{" "}
              <strong>coefficient de revalorisation forfaitaire</strong> des
              valeurs locatives cadastrales, indexé sur l'inflation IPCH de
              novembre de l'année précédente. Ce coefficient s'applique
              mécaniquement à toutes les propriétés bâties en France, sans
              exception.
            </p>
            <p className="text-muted-foreground mb-4">
              Pour 2025, ce taux était de <strong>+3,9%</strong> — l'une des
              hausses les plus fortes depuis 30 ans. Pour 2026, le coefficient
              sera arrêté en loi de finances de fin 2025 et publié au Journal
              Officiel début janvier 2026.
            </p>
            <p className="text-muted-foreground mb-6">
              À cette revalorisation nationale s'ajoutent les{" "}
              <strong>taux votés localement</strong> par votre commune,
              intercommunalité et département. Un propriétaire dans une ville qui
              a augmenté ses taux peut donc subir une double hausse.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-amber-800 text-sm">
                  <strong>À retenir :</strong> même si votre bien n'a pas changé,
                  votre taxe foncière 2026 sera supérieure à celle de 2025.
                  C'est la conséquence mécanique de la revalorisation
                  cadastrale annuelle.
                </p>
              </div>
            </div>

            {/* Section 2 */}
            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Pourquoi la taxe foncière a-t-elle autant augmenté ces 10 dernières
              années ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Entre 2013 et 2023, la taxe foncière moyenne a progressé de{" "}
              <strong>+31,4%</strong>. Trois facteurs expliquent cette évolution :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "La revalorisation annuelle des valeurs locatives cadastrales, accélérée par l'inflation post-Covid",
                "La suppression de la taxe d'habitation sur les résidences principales, qui a conduit de nombreuses communes à compenser le manque de recettes en augmentant les taux de taxe foncière",
                "La montée en charge des taxes annexes : TEOM (taxe d'enlèvement des ordures ménagères), GEMAPI, TSE",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-muted-foreground"
                >
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              Face à ces hausses structurelles, la seule marge de manœuvre du
              contribuable reste la{" "}
              <strong>contestation de la base d'imposition</strong> — c'est-à-dire
              la valeur locative cadastrale sur laquelle est appliqué le taux.
            </p>

            {/* Section 3 */}
            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment est calculée votre taxe foncière en 2026 ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Le calcul de la taxe foncière suit une formule précise :
            </p>
            <div className="bg-card border border-border rounded-xl p-6 mb-6 font-mono text-sm">
              <p className="text-foreground font-semibold mb-2">Formule officielle :</p>
              <p className="text-primary">
                Taxe foncière = Valeur locative cadastrale × 50% × Taux global
              </p>
              <p className="text-muted-foreground mt-3 text-xs">
                La valeur locative nette (revenu cadastral) = VLC brute × 50%
                d'abattement forfaitaire
              </p>
            </div>
            <p className="text-muted-foreground mb-4">
              La <strong>Valeur Locative Cadastrale (VLC)</strong> est elle-même
              calculée ainsi (méthode 1970, Art. 324 O à R du CGI) :
            </p>
            <div className="bg-card border border-border rounded-xl p-6 mb-6 font-mono text-sm">
              <p className="text-foreground font-semibold mb-2">Calcul de la VLC :</p>
              <p className="text-primary">
                VLC = Surface pondérée × Tarif au m² × Coefficients correctifs
              </p>
              <p className="text-muted-foreground mt-3 text-xs">
                Tarif au m² : fixé par catégorie cadastrale et commune en 1970,
                revalorisé annuellement · Coefficients : entretien, situation
                générale, situation particulière
              </p>
            </div>
            <p className="text-muted-foreground mb-6">
              C'est à chaque étape de ce calcul que des erreurs peuvent
              s'accumuler. Une surface surévaluée de 10%, une catégorie trop
              haute ou des coefficients mal appliqués peuvent gonfler votre taxe
              foncière de plusieurs centaines d'euros par an.
            </p>

            {/* Section 4 */}
            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les erreurs fréquentes dans les avis de taxe foncière 2026
            </h2>
            <p className="text-muted-foreground mb-6">
              Les données cadastrales ont été établies dans les années 1970 et
              n'ont pas été vérifiées depuis pour la grande majorité des biens.
              Voici les erreurs les plus répandues :
            </p>

            <div className="space-y-6 mb-8">
              {[
                {
                  title: "Erreur de surface pondérée",
                  desc: "La surface prise en compte par l'administration ne correspond pas à la surface réelle. Les pièces peuvent être comptabilisées deux fois, les coefficients de pondération (0,3 pour caves et greniers, 0,5 pour annexes) mal appliqués.",
                  freq: "Très fréquent",
                },
                {
                  title: "Mauvaise catégorie cadastrale",
                  desc: "Il existe 8 catégories de logements (de 1 « grand luxe » à 8 « très médiocre »). Un bien classé en catégorie 3 au lieu de 4 peut voir sa VLC augmenter de 15 à 25%. La catégorie doit refléter l'état du bien en 1970, pas aujourd'hui.",
                  freq: "Fréquent",
                },
                {
                  title: "Éléments de confort fictifs ou oubliés",
                  desc: "Chaque équipement (baignoire, WC, lavabo, chauffage central) ajoute une équivalence superficielle. L'administration peut compter des éléments qui n'existaient pas en 1970 ou ignorer leur absence.",
                  freq: "Fréquent",
                },
                {
                  title: "Coefficient de situation incorrectement appliqué",
                  desc: "Un bien en vis-à-vis d'une route, d'une voie ferrée ou dans un environnement dégradé doit bénéficier d'un coefficient de situation générale inférieur à 1. Ces nuisances sont souvent ignorées.",
                  freq: "Moins fréquent",
                },
              ].map((item, i) => (
                <div key={i} className="border border-border rounded-lg p-5">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full whitespace-nowrap">
                      {item.freq}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Section 5 — HowTo */}
            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment contester sa taxe foncière 2026 : procédure étape par étape
            </h2>
            <p className="text-muted-foreground mb-6">
              La contestation est un droit du contribuable, encadré par le Livre
              des Procédures Fiscales (Art. L.190 et R*.196-2). Elle est
              entièrement gratuite. Vous avez jusqu'au{" "}
              <strong>31 décembre 2027</strong> pour contester votre avis 2026.
            </p>

            <div className="space-y-6 mb-8">
              {[
                {
                  step: "1",
                  title: "Analyser votre avis d'imposition",
                  desc: "Repérez la base d'imposition (revenu cadastral) et vérifiez les caractéristiques de votre bien : surface pondérée, catégorie cadastrale, éléments de confort. Ces données figurent dans la matrice cadastrale consultable en mairie.",
                },
                {
                  step: "2",
                  title: "Identifier les erreurs cadastrales",
                  desc: "Comparez les données de l'administration avec la réalité physique de votre bien. Mesurez votre surface habitable réelle, vérifiez les équipements présents en 1970 et l'état général du logement à cette époque.",
                },
                {
                  step: "3",
                  title: "Constituer le dossier de réclamation",
                  desc: "Rassemblez les justificatifs : DPE, plans de l'architecte ou du géomètre, acte de vente mentionnant la surface, photos. Rédigez votre réclamation en citant précisément les erreurs et les articles de loi applicables.",
                },
                {
                  step: "4",
                  title: "Déposer la réclamation avant le 31 décembre 2027",
                  desc: "Envoyez votre dossier par courrier recommandé avec accusé de réception au SIP (Service des Impôts des Particuliers) compétent, ou via votre espace personnel sur impots.gouv.fr. L'administration a 6 mois pour répondre.",
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center flex-shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <p className="text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-10">
              <h3 className="text-2xl font-bold text-foreground mb-3">
                Automatisez votre contestation 2026
              </h3>
              <p className="text-muted-foreground mb-4">
                Analyse gratuite en 5 minutes · Commission uniquement si vous
                gagnez
              </p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier ma taxe foncière 2026{" "}
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            {/* Section 6 — Exonérations */}
            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les exonérations et abattements applicables en 2026
            </h2>
            <p className="text-muted-foreground mb-4">
              Certaines situations ouvrent droit à une{" "}
              <strong>exonération totale ou partielle</strong> de taxe foncière.
              Vérifiez si vous en bénéficiez :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                {
                  label: "Exonération personnes âgées (Art. 1391 B CGI)",
                  desc: "Propriétaires de plus de 75 ans dont le revenu fiscal de référence ne dépasse pas le plafond légal.",
                },
                {
                  label: "Exonération bénéficiaires ASI / ASPA",
                  desc: "Allocation de solidarité aux personnes âgées ou allocation supplémentaire d'invalidité.",
                },
                {
                  label: "Logements neufs (Art. 1383 CGI)",
                  desc: "Exonération de 2 ans pour les constructions nouvelles achevées l'année précédente.",
                },
                {
                  label: "Rénovation énergétique (Art. 1383-0 B CGI)",
                  desc: "Exonération pouvant aller jusqu'à 5 ans pour les travaux d'amélioration de la performance énergétique, sur délibération des collectivités.",
                },
                {
                  label: "Plafonnement en fonction des revenus",
                  desc: "Si votre taxe foncière dépasse 50% de votre revenu fiscal de référence, un dégrèvement est possible sous conditions.",
                },
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 p-4 rounded-lg border border-border"
                >
                  <Shield className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-foreground">{item.label}</p>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>

            {/* FAQ Section */}
            <h2 className="text-2xl font-bold text-foreground mt-10 mb-6">
              Questions fréquentes sur la taxe foncière 2026
            </h2>
            <div className="space-y-5 mb-10">
              {faqItems.map((item, i) => (
                <div key={i} className="border border-border rounded-lg p-5">
                  <h3 className="font-semibold text-foreground mb-2">
                    {item.question}
                  </h3>
                  <p className="text-muted-foreground text-sm">{item.answer}</p>
                </div>
              ))}
            </div>

            {/* Articles connexes */}
            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Articles connexes
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: "Comment Contester sa Taxe Foncière : Guide Complet",
                  href: "/guide/contester-taxe-fonciere",
                },
                {
                  title: "Valeur Locative Cadastrale : Tout Comprendre",
                  href: "/guide/valeur-locative-cadastrale",
                },
                {
                  title: "Comment est Calculée la Taxe Foncière ?",
                  href: "/guide/calcul-taxe-fonciere",
                },
                {
                  title: "Exonérations de Taxe Foncière",
                  href: "/guide/exoneration-taxe-fonciere",
                },
                {
                  title: "Ma Taxe Foncière est Trop Élevée : Que Faire ?",
                  href: "/guide/taxe-fonciere-trop-elevee",
                },
              ].map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors"
                >
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground font-medium">
                    {link.title}
                  </span>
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
