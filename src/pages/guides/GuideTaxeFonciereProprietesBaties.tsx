import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, AlertTriangle, CheckCircle2, Calculator, Scale } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "Le locataire peut-il être redevable de la taxe foncière ?",
    answer: "Non. La taxe foncière est due par le propriétaire ou l'usufruitier du bien au 1er janvier de l'année d'imposition, conformément à l'article 1415 du CGI. Le locataire n'est jamais redevable de la taxe foncière auprès de l'administration fiscale. Certains baux commerciaux prévoient une refacturation de la taxe foncière au locataire, mais c'est une clause contractuelle entre les parties — cela ne modifie pas le redevable légal vis-à-vis de l'administration."
  },
  {
    question: "Qu'est-ce que la taxe foncière sur les propriétés non bâties (TFPNB) ?",
    answer: "La TFPNB est une taxe distincte de la TFPB, qui s'applique aux terrains non construits (terres agricoles, terrains à bâtir, bois et forêts, landes). Elle est calculée sur une base différente et selon des règles spécifiques. La TFPNB est généralement moins élevée que la TFPB et les terrains agricoles bénéficient souvent d'exonérations partielles."
  },
  {
    question: "Mon bien est une construction neuve — suis-je exonéré de taxe foncière ?",
    answer: "Oui, les constructions nouvelles bénéficient d'une exonération de taxe foncière pendant 2 ans à compter de l'achèvement des travaux, en application de l'article 1383 du CGI. Cette exonération est de droit pour la part communale, et certaines communes peuvent y renoncer par délibération. Pour en bénéficier, la construction doit être déclarée dans les 90 jours suivant son achèvement (formulaire H1 pour les maisons individuelles, H2 pour les appartements)."
  },
  {
    question: "Comment évolue ma taxe foncière d'une année sur l'autre ?",
    answer: "La taxe foncière évolue chaque année sous l'effet de deux facteurs : la revalorisation annuelle des bases (coefficient voté en loi de finances, indexé sur l'inflation IPCH — +3,9% en 2024, +1,7% en 2025) et les variations des taux votés par les collectivités locales. Depuis la suppression de la taxe d'habitation sur les résidences principales, certaines communes ont augmenté leurs taux de taxe foncière pour compenser la perte de recettes. Ces deux leviers sont indépendants de la valeur réelle de votre bien."
  }
];

export default function GuideTaxeFonciereProprietesBaties() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Taxe Foncière sur Propriétés Bâties : Tout Comprendre en 2026"
        description="Guide complet sur la taxe foncière sur propriétés bâties (TFPB) : qui paye, comment elle est calculée, quelles exonérations existent et comment réduire sa facture légalement."
      />
      <SchemaOrg type="Article" data={{
        headline: "Taxe Foncière sur Propriétés Bâties (TFPB) : Guide Complet 2026",
        datePublished: "2026-05-21",
        dateModified: "2026-05-21",
        url: `${DOMAIN}/guide/taxe-fonciere-proprietes-baties`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Taxe foncière sur propriétés bâties", url: `${DOMAIN}/guide/taxe-fonciere-proprietes-baties` }
        ]
      }} />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides", href: "/guide/contester-taxe-fonciere" },
            { label: "Taxe foncière sur propriétés bâties" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Taxe Foncière sur Propriétés Bâties (TFPB) : Guide Complet 2026
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La taxe foncière sur les propriétés bâties (TFPB) concerne <strong>près de 35 millions de propriétaires français</strong> et représente environ 45 milliards d'euros de recettes fiscales annuelles. C'est l'un des impôts les plus lourds pour les ménages propriétaires — et l'un des moins bien compris. Ce guide vous explique tout.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Calculator className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Payez-vous le juste montant ?</p>
                  <p className="text-muted-foreground text-sm mb-3">Environ 30% des avis contiennent des erreurs. Notre simulateur vérifie votre base d'imposition gratuitement en quelques minutes.</p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Vérifier gratuitement <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Qui est redevable de la taxe foncière ?
            </h2>
            <p className="text-muted-foreground mb-4">
              L'article 1415 du Code général des impôts (CGI) est clair : la taxe foncière est due par le <strong>propriétaire ou l'usufruitier du bien au 1er janvier de l'année d'imposition</strong>. Cette date du 1er janvier est fondamentale : même si vous vendez votre bien en février, c'est vous qui payez la taxe foncière pour l'année entière.
            </p>
            <p className="text-muted-foreground mb-4">
              Quelques cas particuliers méritent attention :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Indivision : tous les indivisaires sont solidairement redevables — l'administration peut réclamer la totalité à l'un d'entre eux",
                "Nu-propriétaire et usufruitier : c'est l'usufruitier qui est redevable de la taxe foncière, pas le nu-propriétaire",
                "Locataire : jamais redevable de la taxe foncière auprès de l'administration, quelle que soit la clause du bail",
                "Emphytéote (bail emphytéotique) : c'est l'emphytéote qui est redevable pendant la durée du bail",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Quels biens sont soumis à la TFPB ?
            </h2>
            <p className="text-muted-foreground mb-4">
              La TFPB s'applique à l'ensemble des constructions fixes sur le territoire français. Les principales catégories de biens concernés sont :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Logements d'habitation : résidences principales, résidences secondaires, logements loués",
                "Locaux professionnels : bureaux, commerces, entrepôts, ateliers",
                "Installations fixes assimilées à des constructions : piscines couvertes ou chauffées, serres permanentes, hangars, silos",
                "Terrains de camping et de loisirs aménagés de façon permanente",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              Les terrains non bâtis (terres agricoles, terrains à bâtir, bois et forêts) ne sont pas soumis à la TFPB mais à la <strong>taxe foncière sur les propriétés non bâties (TFPNB)</strong>, qui obéit à des règles différentes.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment est calculée la TFPB ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Le calcul de la taxe foncière repose sur deux composantes : une <strong>base d'imposition</strong> et des <strong>taux</strong> votés par les collectivités locales.
            </p>
            <p className="text-muted-foreground mb-4">
              La base d'imposition est le <strong>revenu cadastral</strong>, qui représente 50% de la valeur locative cadastrale (VLC) du bien. La VLC est une estimation du loyer théorique annuel du bien, calculée selon les règles de la révision générale des évaluations foncières de 1970 et actualisée chaque année par des coefficients légaux. C'est cette base qui peut contenir des erreurs historiques.
            </p>
            <p className="text-muted-foreground mb-4">
              Les taux applicables comprennent :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Taux communal : voté par le conseil municipal, entre 10% et 55% selon les communes",
                "Taux intercommunal : voté par l'EPCI (communauté de communes, communauté d'agglomération...)",
                "Taux TEOM : Taxe d'Enlèvement des Ordures Ménagères, entre 5% et 20%",
                "Taux GEMAPI : Gestion des milieux aquatiques et prévention des inondations (quelques euros en général)",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <Scale className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              Le montant total de la taxe foncière est la somme des produits de la base par chacun de ces taux. Si la base est erronée, toutes les cotisations sont surévaluées dans la même proportion. Le calcul exact de la VLC nécessite une expertise technique — vérifiez gratuitement avec notre simulateur.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              L'évolution de la taxe foncière ces 10 dernières années
            </h2>
            <p className="text-muted-foreground mb-4">
              La taxe foncière a connu une hausse structurelle significative sur la dernière décennie, sous l'effet de deux facteurs cumulés : la revalorisation annuelle des bases cadastrales et la hausse des taux dans de nombreuses communes.
            </p>

            <div className="overflow-x-auto mb-6">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-muted">
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Année</th>
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Coefficient de revalorisation</th>
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Contexte</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { year: "2020", coef: "+0,9%", context: "Inflation faible" },
                    { year: "2021", coef: "+0,2%", context: "Covid — inflation nulle" },
                    { year: "2022", coef: "+3,4%", context: "Reprise post-Covid" },
                    { year: "2023", coef: "+7,1%", context: "Pic inflationniste" },
                    { year: "2024", coef: "+3,9%", context: "Normalisation progressive" },
                    { year: "2025", coef: "+1,7%", context: "Retour à inflation modérée" },
                  ].map((row, i) => (
                    <tr key={i} className={i % 2 === 1 ? "bg-muted/30" : ""}>
                      <td className="border border-border px-4 py-2 font-medium text-foreground">{row.year}</td>
                      <td className="border border-border px-4 py-2 text-muted-foreground">{row.coef}</td>
                      <td className="border border-border px-4 py-2 text-muted-foreground">{row.context}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-muted-foreground mb-6">
              Sur la période 2013-2023, la taxe foncière moyenne a augmenté de +31,4% au niveau national. Cette hausse est amplifiée dans les communes qui ont relevé leurs taux, notamment après la suppression de la taxe d'habitation sur les résidences principales, qui a conduit certaines collectivités à compenser la perte de recettes par une hausse de la taxe foncière.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les exonérations de TFPB
            </h2>
            <p className="text-muted-foreground mb-4">
              Plusieurs dispositifs d'exonération peuvent réduire votre taxe foncière, mais tous ne sont pas appliqués automatiquement :
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Exonération constructions neuves (Art. 1383 CGI)
            </h3>
            <p className="text-muted-foreground mb-4">
              Les constructions nouvelles, reconstructions et additions de construction sont exonérées de TFPB pendant 2 ans à compter de l'achèvement. Elle s'applique automatiquement à la part de l'État et de la commune (sauf délibération contraire). Cette exonération doit être déclarée dans les 90 jours suivant l'achèvement (formulaire H1 ou H2).
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Exonération rénovation énergétique (Art. 1383-0 B CGI)
            </h3>
            <p className="text-muted-foreground mb-4">
              Les propriétaires ayant réalisé certains travaux de rénovation énergétique peuvent bénéficier d'une exonération de 50% à 100% pendant 3 ans. Cette exonération n'est pas automatique : elle nécessite une demande auprès du SIP avant le 1er janvier de l'année de son application et une délibération favorable de la commune.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Exonération personnes âgées et handicapées (Art. 1390-1391 CGI)
            </h3>
            <p className="text-muted-foreground mb-4">
              Les personnes âgées de plus de 75 ans dont les revenus n'excèdent pas certains plafonds (Art. 1391 CGI) sont exonérées de TFPB sur leur résidence principale. Celles de 65 à 75 ans bénéficient d'un dégrèvement de 100 € (Art. 1391 B). Ces exonérations sont accordées automatiquement sous conditions de ressources.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Logements sociaux (Art. 1384 et suivants CGI)
            </h3>
            <p className="text-muted-foreground mb-4">
              Les logements financés par des prêts aidés de l'État (PLA, PLUS, PLS) bénéficient d'exonérations de longue durée, pouvant aller de 15 à 25 ans selon le type de financement. Ces exonérations s'appliquent automatiquement lors de la construction.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment vérifier si vous payez trop ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Environ 30% des avis de taxe foncière contiennent des erreurs dans la base d'imposition. Ces erreurs proviennent des données cadastrales établies en 1970 et jamais revérifiées systématiquement. Les principales sources d'erreur sont : la surface pondérée, la catégorie cadastrale, les éléments de confort recensés, et les coefficients de situation.
            </p>
            <p className="text-muted-foreground mb-6">
              <strong>Le calcul exact nécessite une expertise technique</strong> — ne tentez pas de reconstituer la VLC seul. Notre simulateur analyse votre situation selon la méthode officielle DGFIP et identifie précisément les anomalies éventuelles, gratuitement et en quelques minutes.
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">Le calcul exact nécessite une expertise technique</h3>
              <p className="text-muted-foreground mb-4">Vérifiez gratuitement avec notre simulateur — analyse en 5 minutes, commission uniquement si vous gagnez.</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier gratuitement <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Questions fréquentes sur la TFPB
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
                { title: "Surface Pondérée et Taxe Foncière", href: "/guide/surface-ponderee" },
                { title: "Délais pour Contester sa Taxe Foncière", href: "/guide/delais-contestation-taxe-fonciere" },
                { title: "TEOM : Comment Contester", href: "/guide/teom-contestation" },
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
