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
  TrendingUp,
  AlertTriangle,
  Calendar,
  Search,
  Shield,
} from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

export default function GuideRevalorisationTaxeFonciere() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Réévaluation Taxe Foncière 2025-2026 : Hausse, Causes et Recours"
        description="Pourquoi votre taxe foncière augmente chaque année : revalorisation nationale, hausse des taux locaux, erreurs de base. Comment vérifier et contester."
      />
      <SchemaOrg
        type="Article"
        data={{
          headline: "Réévaluation Taxe Foncière 2025-2026 : Comprendre et Réagir",
          datePublished: "2026-06-26",
          dateModified: "2026-06-26",
          url: `${DOMAIN}/guide/revalorisation-taxe-fonciere`,
          author: { "@type": "Organization", name: "MaTaxeFoncière.fr" },
        }}
      />
      <SchemaOrg
        type="BreadcrumbList"
        data={{
          items: [
            { name: "Accueil", url: DOMAIN },
            { name: "Guides", url: `${DOMAIN}/guides` },
            {
              name: "Réévaluation Taxe Foncière",
              url: `${DOMAIN}/guide/revalorisation-taxe-fonciere`,
            },
          ],
        }}
      />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb
            items={[{ label: "Guides" }, { label: "Réévaluation Taxe Foncière" }]}
          />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Réévaluation de la Taxe Foncière 2025-2026 : ce qui change pour vous
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Chaque année, votre taxe foncière augmente — parfois fortement.
              Cette hausse résulte de <strong>trois mécanismes cumulatifs</strong> :
              la revalorisation nationale votée en loi de finances, la décision
              des collectivités locales sur leurs taux, et l'évolution
              éventuelle de la base d'imposition de votre bien. Comprendre
              chacun de ces leviers est le seul moyen de savoir si la hausse
              que vous subissez est légitime — ou contestable.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Calendar className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">
                    En bref
                  </p>
                  <p className="text-muted-foreground text-sm">
                    La revalorisation nationale s'applique automatiquement à toutes les
                    valeurs locatives cadastrales. Les communes votent en plus
                    leurs propres taux. Si votre hausse dépasse nettement ces
                    deux effets cumulés, votre base d'imposition contient
                    probablement une erreur — vérifiable et corrigible.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les trois causes d'une hausse de taxe foncière
            </h2>

            <div className="space-y-4 mb-6">
              {[
                {
                  icon: TrendingUp,
                  title: "1. La revalorisation nationale annuelle",
                  desc: "Chaque année, le Parlement vote un coefficient qui réévalue automatiquement toutes les valeurs locatives cadastrales (article 1518 bis CGI). Cette hausse est uniforme sur tout le territoire et s'applique sans aucune démarche. Elle reflète en théorie l'inflation des loyers, mais s'écarte parfois de la conjoncture immobilière réelle.",
                },
                {
                  icon: Search,
                  title: "2. Les taux votés par votre commune et votre intercommunalité",
                  desc: "Communes, EPCI et — pour le bâti — départements votent chaque année leur taux d'imposition. Depuis la suppression de la taxe d'habitation sur la résidence principale, de nombreuses collectivités ont relevé leur taux de taxe foncière pour compenser la perte de recettes. C'est souvent la principale cause d'une hausse brutale.",
                },
                {
                  icon: AlertTriangle,
                  title: "3. L'évolution de votre base d'imposition",
                  desc: "Travaux déclarés, changement de catégorie, ajout d'un élément de confort dans les fichiers cadastraux : votre valeur locative peut être recalculée à la hausse. Mais aussi — et c'est plus fréquent qu'on ne le pense — une erreur historique non corrigée gonfle votre base année après année.",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex gap-3 items-start bg-card border border-border rounded-lg p-4"
                >
                  <item.icon className="w-6 h-6 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground">{item.title}</p>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment vérifier votre hausse en 4 étapes
            </h2>

            <ol className="space-y-3 mb-6 text-muted-foreground list-decimal pl-6">
              <li>
                <strong>Comparez la base d'imposition</strong> de votre avis
                avec celle de l'année précédente. C'est la ligne « base nette
                d'imposition » qui sert au calcul.
              </li>
              <li>
                <strong>Vérifiez les taux votés par vos collectivités</strong>{" "}
                (commune, EPCI, syndicat). Ils figurent sur votre avis et sont
                publiés en mairie après le vote du budget.
              </li>
              <li>
                <strong>Recalculez l'effet de la revalorisation nationale</strong>{" "}
                sur votre base : si la hausse réelle dépasse nettement ce
                coefficient cumulé à la hausse des taux, il y a très probablement
                une anomalie dans votre valeur locative.
              </li>
              <li>
                <strong>Contrôlez la composition de votre bien</strong> dans les
                fichiers cadastraux : surface, catégorie, éléments de confort.
                Une simple erreur de surface peut représenter plusieurs centaines
                d'euros par an.
              </li>
            </ol>

            <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-destructive mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">
                    Votre hausse vous semble injustifiée ?
                  </p>
                  <p className="text-muted-foreground text-sm mb-3">
                    Notre analyse gratuite détecte les anomalies de base
                    d'imposition en 5 minutes. Si une économie est identifiée,
                    nous nous occupons de la réclamation auprès du centre des
                    impôts.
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

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Hausse 2025-2026 : à quoi vous attendre
            </h2>
            <p className="text-muted-foreground mb-4">
              Après plusieurs années de revalorisation nationale exceptionnellement
              élevée (liée à l'inflation des loyers de référence), la tendance se
              normalise. Mais les hausses de taux locaux, elles, continuent : de
              nombreuses communes prévoient de nouvelles augmentations pour
              équilibrer leur budget. Le résultat net pour la plupart des
              propriétaires : une hausse comprise entre la simple revalorisation
              nationale et un doublement de celle-ci selon la politique fiscale
              locale.
            </p>
            <p className="text-muted-foreground mb-6">
              <Link
                to="/guide/taxe-fonciere-2026"
                className="text-primary hover:underline"
              >
                → Voir le guide complet Taxe Foncière 2026
              </Link>
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Ce que vous pouvez réellement contester
            </h2>
            <p className="text-muted-foreground mb-4">
              La revalorisation nationale et les taux votés par les collectivités
              ne sont <strong>pas contestables individuellement</strong> : ils
              relèvent de décisions politiques applicables à tous. En revanche,
              vous pouvez agir sur :
            </p>
            <ul className="space-y-2 mb-6 text-muted-foreground">
              <li>
                • La <strong>valeur locative cadastrale</strong> si elle repose
                sur des données erronées (surface, catégorie, éléments de
                confort) —{" "}
                <Link
                  to="/guide/valeur-locative-cadastrale"
                  className="text-primary hover:underline"
                >
                  comprendre la VLC
                </Link>
              </li>
              <li>
                • Une <strong>exonération non appliquée</strong> à laquelle vous
                avez droit (âge, handicap, rénovation, construction neuve) —{" "}
                <Link
                  to="/guide/exoneration-taxe-fonciere"
                  className="text-primary hover:underline"
                >
                  toutes les exonérations
                </Link>
              </li>
              <li>
                • Un <strong>dégrèvement</strong> en cas de plafonnement,
                vacance ou perte de récolte —{" "}
                <Link
                  to="/guide/degrevement-taxe-fonciere"
                  className="text-primary hover:underline"
                >
                  conditions de dégrèvement
                </Link>
              </li>
              <li>
                • Une <strong>erreur de calcul</strong> ou de saisie de la part
                de l'administration
              </li>
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Délais à respecter
            </h2>
            <p className="text-muted-foreground mb-4">
              La réclamation doit parvenir à votre centre des finances publiques
              avant le <strong>31 décembre de l'année qui suit</strong> la mise
              en recouvrement de l'avis. Concrètement : un avis émis en 2025
              peut être contesté jusqu'au 31 décembre 2026.
            </p>
            <p className="text-muted-foreground mb-6">
              <Link
                to="/guide/delais-contestation-taxe-fonciere"
                className="text-primary hover:underline"
              >
                → Tous les délais légaux détaillés
              </Link>
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Shield className="w-6 h-6 text-primary" />
                <h3 className="text-2xl font-bold text-foreground">
                  Ne subissez pas la hausse sans vérifier
                </h3>
              </div>
              <p className="text-muted-foreground mb-4">
                Analyse gratuite en 5 minutes. Honoraires uniquement en cas
                d'économie obtenue.
              </p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Analyser ma taxe foncière{" "}
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Articles connexes
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: "Taxe Foncière 2026 : hausse, calcul, recours",
                  href: "/guide/taxe-fonciere-2026",
                },
                {
                  title: "Comment lire votre avis de taxe foncière",
                  href: "/guide/comment-lire-avis-taxe-fonciere",
                },
                {
                  title: "Valeur Locative Cadastrale : tout comprendre",
                  href: "/guide/valeur-locative-cadastrale",
                },
                {
                  title: "Ma taxe foncière est trop élevée : que faire ?",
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
