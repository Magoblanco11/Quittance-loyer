import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, AlertTriangle, BarChart3, Scale } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const REVALORISATION = [
  { annee: "2019", coef: "+2,2%" },
  { annee: "2020", coef: "+1,2%" },
  { annee: "2021", coef: "+0,2%" },
  { annee: "2022", coef: "+3,4%" },
  { annee: "2023", coef: "+7,1%" },
  { annee: "2024", coef: "+3,9%" },
  { annee: "2025", coef: "+3,9%" },
];

const EXONERATIONS = [
  { type: "Construction neuve (2 ans)", base: "Art. 1383 CGI", condition: "Déclaration H1/H2 dans 90 jours" },
  { type: "Rénovation énergétique (3 ans)", base: "Art. 1383-0 B CGI", condition: "Dépenses > 10 000 € TTC, délibération commune" },
  { type: "Personnes âgées > 75 ans", base: "Art. 1390 CGI", condition: "Sous conditions de revenus" },
  { type: "Bénéficiaires ASPA / ASI", base: "Art. 1391 CGI", condition: "De plein droit, sans condition de revenus" },
  { type: "Logements sociaux", base: "Art. 1384 CGI", condition: "15 à 25 ans selon financement" },
  { type: "Plafonnement revenus modestes", base: "Art. 1391 B ter CGI", condition: "Taxe > 50% du RFR" },
];

export default function Statistiques() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        title="Statistiques Taxe Foncière en France — Données 2026"
        description="Chiffres clés sur la taxe foncière en France : hausse sur 10 ans, taux d'erreurs cadastrales, coefficients de revalorisation et économies moyennes."
      />
      <SchemaOrg type="Article" data={{
        headline: "Statistiques Taxe Foncière en France — Données et Chiffres Clés",
        datePublished: "2026-05-21",
        dateModified: "2026-05-21",
        url: `${DOMAIN}/statistiques`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" },
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Statistiques", url: `${DOMAIN}/statistiques` },
        ],
      }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <SEOBreadcrumb items={[{ label: "Statistiques" }]} />

          <div className="mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Taxe Foncière en France : Données et Statistiques Clés
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl">
              Chiffres de référence sur la taxe foncière française — pour propriétaires, journalistes et chercheurs.
              Données issues de la DGFIP, de la loi de finances et des associations de contribuables.
            </p>
          </div>

          {/* Chiffres clés */}
          <section className="mb-14">
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-warning" />
              Chiffres clés
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { value: "30%", label: "des avis contiennent une erreur cadastrale", source: "Estimation DGFIP / UFC-Que Choisir" },
                { value: "~350 €", label: "d'économie annuelle possible en cas d'erreur (ordre de grandeur)", source: "Estimation — simulations réalisées sur la plateforme" },
                { value: "+31,4%", label: "de hausse de la taxe foncière entre 2013 et 2023", source: "DGFIP — statistiques fiscales locales" },
                { value: "35 M", label: "de propriétaires assujettis à la TFPB en France", source: "INSEE — Recensement 2023" },
              ].map((stat) => (
                <div key={stat.value} className="bg-card border border-border rounded-xl p-6 text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-sm text-foreground font-medium mb-1">{stat.label}</div>
                  <div className="text-xs text-muted-foreground">{stat.source}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Coefficients de revalorisation */}
          <section className="mb-14">
            <h2 className="text-2xl font-bold text-foreground mb-2 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-primary" />
              Coefficients de revalorisation annuels (loi de finances)
            </h2>
            <p className="text-muted-foreground mb-6">
              Chaque année, la loi de finances fixe un coefficient de revalorisation forfaitaire appliqué à toutes les valeurs locatives cadastrales, indexé sur l'inflation IPCH de novembre N-1.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-border rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary">
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Année</th>
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Coefficient de revalorisation</th>
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Base légale</th>
                  </tr>
                </thead>
                <tbody>
                  {REVALORISATION.map((row, i) => (
                    <tr key={row.annee} className={i % 2 === 0 ? "bg-background" : "bg-secondary/30"}>
                      <td className="p-3 font-medium text-foreground border-b border-border">{row.annee}</td>
                      <td className="p-3 text-primary font-bold border-b border-border">{row.coef}</td>
                      <td className="p-3 text-muted-foreground text-sm border-b border-border">Loi de finances {row.annee} — Art. 1518 bis CGI</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Source : Journal Officiel — Lois de finances annuelles</p>
          </section>

          {/* Fourchettes de taux communaux */}
          <section className="mb-14">
            <h2 className="text-2xl font-bold text-foreground mb-2 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-accent" />
              Fourchettes de taux communaux de taxe foncière (2025)
            </h2>
            <p className="text-muted-foreground mb-6">
              Les taux d'imposition varient fortement selon les communes. Le taux global inclut le taux communal, intercommunal et les taxes additionnelles (TEOM, GEMAPI).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-border rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary">
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Type de territoire</th>
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Taux communal (fourchette)</th>
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Exemples</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { type: "Communes rurales", fourchette: "10% – 25%", exemples: "Petites communes, zones agricoles" },
                    { type: "Villes moyennes", fourchette: "25% – 40%", exemples: "Angers, Reims, Brest" },
                    { type: "Grandes villes", fourchette: "35% – 55%", exemples: "Lyon, Marseille, Toulouse" },
                    { type: "Île-de-France (hors Paris)", fourchette: "15% – 35%", exemples: "Versailles, Vincennes, Boulogne" },
                    { type: "Paris", fourchette: "~13,5%", exemples: "Taux historiquement bas" },
                    { type: "TEOM (nationale)", fourchette: "5% – 20%", exemples: "Médiane nationale ~10%" },
                  ].map((row, i) => (
                    <tr key={row.type} className={i % 2 === 0 ? "bg-background" : "bg-secondary/30"}>
                      <td className="p-3 font-medium text-foreground border-b border-border">{row.type}</td>
                      <td className="p-3 text-primary font-bold border-b border-border">{row.fourchette}</td>
                      <td className="p-3 text-muted-foreground text-sm border-b border-border">{row.exemples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Source : DGFIP — Données de fiscalité locale par commune (data.gouv.fr)</p>
          </section>

          {/* Économies potentielles */}
          <section className="mb-14">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Économies potentielles selon le type d'erreur
            </h2>
            <p className="text-muted-foreground mb-6">
              Les économies dépendent de l'ampleur des erreurs cadastrales et du taux d'imposition local. Ces fourchettes sont indicatives, estimées à partir des simulations réalisées sur la plateforme et des taux publics DGFiP.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-border rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary">
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Type d'erreur</th>
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Économie annuelle estimée</th>
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Économie sur 10 ans</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { type: "Erreur de surface mineure (< 10 m²)", annuelle: "150 – 300 €", dixAns: "1 500 – 3 000 €" },
                    { type: "Mauvaise catégorie cadastrale", annuelle: "300 – 600 €", dixAns: "3 000 – 6 000 €" },
                    { type: "Éléments de confort fictifs multiples", annuelle: "200 – 450 €", dixAns: "2 000 – 4 500 €" },
                    { type: "Erreurs multiples cumulées", annuelle: "600 € et plus", dixAns: "6 000 € et plus" },
                  ].map((row, i) => (
                    <tr key={row.type} className={i % 2 === 0 ? "bg-background" : "bg-secondary/30"}>
                      <td className="p-3 font-medium text-foreground border-b border-border">{row.type}</td>
                      <td className="p-3 text-success font-bold border-b border-border">{row.annuelle}</td>
                      <td className="p-3 text-success border-b border-border">{row.dixAns}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Exonérations */}
          <section className="mb-14">
            <h2 className="text-2xl font-bold text-foreground mb-2 flex items-center gap-2">
              <Scale className="w-6 h-6 text-success" />
              Exonérations légales de taxe foncière
            </h2>
            <p className="text-muted-foreground mb-6">
              Plusieurs exonérations légales existent mais ne sont pas appliquées automatiquement. Vérifiez si vous y avez droit.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-border rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary">
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Type d'exonération</th>
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Base légale</th>
                    <th className="text-left p-3 font-semibold text-foreground border-b border-border">Condition principale</th>
                  </tr>
                </thead>
                <tbody>
                  {EXONERATIONS.map((row, i) => (
                    <tr key={row.type} className={i % 2 === 0 ? "bg-background" : "bg-secondary/30"}>
                      <td className="p-3 font-medium text-foreground border-b border-border">{row.type}</td>
                      <td className="p-3 text-primary text-sm border-b border-border">{row.base}</td>
                      <td className="p-3 text-muted-foreground text-sm border-b border-border">{row.condition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Sources */}
          <section className="mb-14 bg-secondary/30 rounded-xl p-6">
            <h2 className="text-xl font-bold text-foreground mb-4">Sources officielles</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• <strong>DGFIP</strong> — Données de fiscalité locale : data.gouv.fr/fr/datasets/impots-locaux/</li>
              <li>• <strong>Légifrance</strong> — Code Général des Impôts (CGI) : legifrance.gouv.fr</li>
              <li>• <strong>BOFiP</strong> — Bulletin Officiel des Finances Publiques : bofip.impots.gouv.fr</li>
              <li>• <strong>INSEE</strong> — Statistiques sur la propriété immobilière : insee.fr</li>
              <li>• <strong>UFC-Que Choisir</strong> — Études sur les erreurs cadastrales</li>
              <li>• <strong>Associations de contribuables</strong> — Données sur les économies moyennes</li>
            </ul>
          </section>

          <div className="bg-gradient-to-r from-primary/10 to-success/10 border border-primary/20 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-3">
              Vérifiez si vous faites partie des 30% concernés
            </h2>
            <p className="text-muted-foreground mb-6">
              Analyse gratuite en 5 minutes. Aucun engagement.
            </p>
            <Button variant="success" asChild size="lg">
              <Link to="/taxe-fonciere">
                Analyser ma taxe foncière
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
