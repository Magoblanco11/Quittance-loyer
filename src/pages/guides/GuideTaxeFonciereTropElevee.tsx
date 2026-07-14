import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, AlertTriangle, TrendingUp, Search, Shield } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

export default function GuideTaxeFonciereTropElevee() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead ogType="article"
        title="Taxe Foncière Trop Élevée : Comment Réagir et Obtenir une Réduction"
        description="Votre taxe foncière a fortement augmenté ou vous semble trop élevée ? Découvrez les causes et les solutions concrètes pour la faire baisser légalement."
      />
      <SchemaOrg type="Article" data={{
        headline: "Taxe Foncière Trop Élevée : Comment Réagir",
        datePublished: "2026-05-13",
        dateModified: "2026-05-13",
        url: `${DOMAIN}/guide/taxe-fonciere-trop-elevee`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Taxe Foncière Trop Élevée", url: `${DOMAIN}/guide/taxe-fonciere-trop-elevee` }
        ]
      }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides" },
            { label: "Taxe Foncière Trop Élevée" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Ma Taxe Foncière est Trop Élevée : Que Faire ?
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Votre taxe foncière a augmenté de manière significative ? Vous avez l'impression de payer plus que vos voisins pour un bien similaire ? <strong>Vous n'êtes pas seul.</strong> En France, la taxe foncière a augmenté en moyenne de <strong>+31,4% en 10 ans</strong>, bien plus que l'inflation.
            </p>

            <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-destructive mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Vérifiez immédiatement votre taxe foncière</p>
                  <p className="text-muted-foreground text-sm mb-3">Notre analyse gratuite détecte les erreurs de calcul en 5 minutes. 30% des avis contiennent une anomalie.</p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Lancer l'analyse gratuite <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Pourquoi votre taxe foncière augmente
            </h2>
            <p className="text-muted-foreground mb-4">
              Plusieurs facteurs expliquent la hausse continue de la taxe foncière en France :
            </p>

            <div className="space-y-4 mb-6">
              {[
                { icon: TrendingUp, title: "Revalorisation annuelle automatique", desc: "Chaque année, la loi de finances applique un coefficient d'augmentation à toutes les valeurs locatives cadastrales. En 2025, c'est +3,9%. Cette hausse s'applique uniformément, que votre bien ait pris ou perdu de la valeur." },
                { icon: Search, title: "Hausse des taux communaux", desc: "Les collectivités locales votent leurs taux d'imposition. Face à la baisse des dotations de l'État et à la suppression de la taxe d'habitation, de nombreuses communes ont augmenté leur taux de taxe foncière pour compenser." },
                { icon: AlertTriangle, title: "Erreurs dans les fichiers cadastraux", desc: "Surfaces mal mesurées, catégorie trop élevée, éléments de confort fictifs... Les erreurs dans les bases cadastrales se cumulent d'année en année et gonflent artificiellement votre base d'imposition." },
              ].map((item, i) => (
                <div key={i} className="flex gap-3 items-start bg-card border border-border rounded-lg p-4">
                  <item.icon className="w-6 h-6 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground">{item.title}</p>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les signaux d'alerte d'une taxe trop élevée
            </h2>
            <p className="text-muted-foreground mb-4">
              Voici les situations qui doivent vous alerter :
            </p>
            <ul className="space-y-2 mb-6 text-muted-foreground">
              <li>• <strong>Augmentation brutale</strong> d'une année sur l'autre (hors revalorisation nationale)</li>
              <li>• <strong>Écart important</strong> avec des biens similaires dans votre quartier</li>
              <li>• <strong>Base d'imposition élevée</strong> par rapport à la surface réelle de votre logement</li>
              <li>• <strong>Catégorie cadastrale</strong> qui ne correspond pas à la qualité réelle de votre bien</li>
              <li>• <strong>Travaux de rénovation récents</strong> non pris en compte pour une exonération</li>
              <li>• <strong>Situation personnelle</strong> (âge, handicap, revenus) non prise en compte</li>
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les solutions concrètes pour faire baisser votre taxe
            </h2>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              1. Vérifier et contester la base d'imposition
            </h3>
            <p className="text-muted-foreground mb-4">
              C'est le levier le plus efficace. Si votre valeur locative cadastrale est surévaluée, vous pouvez obtenir un <strong>dégrèvement rétroactif</strong>. Les erreurs les plus fréquentes portent sur la surface pondérée (comptée en trop), la catégorie cadastrale (trop élevée) et les éléments de confort (fictifs).
            </p>
            <p className="text-muted-foreground mb-6">
              <Link to="/guide/contester-taxe-fonciere" className="text-primary hover:underline">→ Guide complet : Comment contester sa taxe foncière</Link>
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              2. Vérifier les exonérations applicables
            </h3>
            <p className="text-muted-foreground mb-4">
              De nombreuses exonérations existent mais ne sont pas appliquées automatiquement. Construction neuve, rénovation énergétique, situation de handicap ou d'âge : vérifiez que vous bénéficiez de toutes les exonérations auxquelles vous avez droit.
            </p>
            <p className="text-muted-foreground mb-6">
              <Link to="/guide/exoneration-taxe-fonciere" className="text-primary hover:underline">→ Guide complet : Toutes les exonérations de taxe foncière</Link>
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              3. Demander un plafonnement
            </h3>
            <p className="text-muted-foreground mb-4">
              Si votre revenu fiscal de référence ne dépasse pas certains seuils, vous pouvez bénéficier d'un <strong>plafonnement de la taxe foncière</strong> à 50% de vos revenus (article 1391 B ter du CGI). L'excédent vous est alors remboursé sous forme de dégrèvement.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              4. Signaler des changements de consistance
            </h3>
            <p className="text-muted-foreground mb-4">
              Si votre bien a perdu de la valeur (dégradation, perte d'un élément de confort, réduction de surface suite à une division), vous devez le signaler pour que la VLC soit recalculée à la baisse. Utilisez la déclaration foncière modèle IL.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Combien pouvez-vous économiser ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Les économies dépendent de l'ampleur des erreurs détectées. Voici les ordres de grandeur constatés :
            </p>
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {[
                { title: "150-300€", desc: "Erreur de surface mineure" },
                { title: "300-600€", desc: "Mauvaise catégorie cadastrale" },
                { title: "600€+", desc: "Erreurs cumulées multiples" },
              ].map((item, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{item.title}</p>
                  <p className="text-sm text-muted-foreground">/an {item.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-muted-foreground mb-6">
              Et ces économies se répètent <strong>chaque année</strong>, puisque la correction est définitive dans les fichiers cadastraux.
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Shield className="w-6 h-6 text-primary" />
                <h3 className="text-2xl font-bold text-foreground">Ne payez plus trop</h3>
              </div>
              <p className="text-muted-foreground mb-4">Analyse gratuite en 5 minutes. Commission uniquement si vous obtenez une réduction.</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Analyser ma taxe foncière <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Articles connexes
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Valeur Locative Cadastrale : Tout Comprendre", href: "/guide/valeur-locative-cadastrale" },
                { title: "Comment est Calculée la Taxe Foncière ?", href: "/guide/calcul-taxe-fonciere" },
                { title: "Exonérations de Taxe Foncière", href: "/guide/exoneration-taxe-fonciere" },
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
