import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, Calculator, Percent } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

export default function GuideCalculTaxeFonciere() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead ogType="article"
        title="Calcul Taxe Foncière 2026 : Méthode et Exemples"
        description="Comment est calculée votre taxe foncière ? Valeur locative cadastrale, taux communaux, abattement de 50% : formule détaillée avec exemples chiffrés."
      />
      <SchemaOrg type="Article" data={{
        headline: "Calcul de la Taxe Foncière 2026 : Méthode Complète",
        datePublished: "2026-03-08",
        dateModified: "2026-06-09",
        url: `${DOMAIN}/guide/calcul-taxe-fonciere`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Calcul Taxe Foncière", url: `${DOMAIN}/guide/calcul-taxe-fonciere` }
        ]
      }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides" },
            { label: "Calcul de la Taxe Foncière" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Comment est Calculée la Taxe Foncière en 2026 ?
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La taxe foncière sur les propriétés bâties (TFPB) est l'impôt local le plus important pour les propriétaires français. Comprendre son mode de calcul permet de vérifier si vous payez le juste montant.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Calculator className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Vérifiez votre calcul en 5 minutes</p>
                  <p className="text-muted-foreground text-sm mb-3">Notre simulateur recalcule votre taxe foncière et détecte les erreurs.</p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Lancer le simulateur <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              La formule de calcul
            </h2>
            <p className="text-muted-foreground mb-4">
              La taxe foncière se calcule en trois étapes simples :
            </p>
            <div className="bg-card border-2 border-primary/20 rounded-xl p-6 mb-6 space-y-3">
              <div className="font-mono text-center text-lg text-foreground">
                <p className="font-bold">Base d'imposition = VLC × coefficient d'actualisation × 50%</p>
              </div>
              <div className="font-mono text-center text-lg text-foreground">
                <p className="font-bold">Taxe foncière = Base d'imposition × Taux d'imposition</p>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Étape 1 : La valeur locative cadastrale (VLC)
            </h3>
            <p className="text-muted-foreground mb-4">
              C'est le loyer annuel théorique de votre bien, calculé à partir des caractéristiques enregistrées au cadastre : surface pondérée, catégorie du local, éléments de confort, et coefficients de situation. Cette valeur de base date de <strong>1970</strong> pour les locaux d'habitation.
            </p>
            <p className="text-muted-foreground mb-6">
              Pour en savoir plus : <Link to="/guide/valeur-locative-cadastrale" className="text-primary hover:underline">Guide complet sur la VLC →</Link>
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Étape 2 : Le coefficient de revalorisation
            </h3>
            <p className="text-muted-foreground mb-4">
              Chaque année, la loi de finances fixe un coefficient de revalorisation qui actualise la VLC. Ce coefficient est censé suivre l'inflation des loyers. En 2025, il est de <strong>+3,9%</strong> (cumulatif depuis 1970).
            </p>
            <p className="text-muted-foreground mb-6">
              Cette revalorisation annuelle explique pourquoi votre taxe foncière augmente chaque année, même si rien n'a changé dans votre bien.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Étape 3 : L'abattement de 50%
            </h3>
            <p className="text-muted-foreground mb-4">
              La base d'imposition bénéficie d'un <strong>abattement forfaitaire de 50%</strong>, censé couvrir les frais de gestion, d'assurance et d'entretien du propriétaire. C'est un avantage automatique, pas besoin de le demander.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Étape 4 : Les taux d'imposition
            </h3>
            <p className="text-muted-foreground mb-4">
              La base d'imposition est ensuite multipliée par les taux votés par les collectivités locales :
            </p>
            <div className="space-y-2 mb-6">
              {[
                { label: "Taux communal", desc: "Voté par la commune (le plus important, souvent entre 15% et 50%)" },
                { label: "Taux intercommunal", desc: "Voté par l'EPCI (communauté de communes, métropole...)" },
                { label: "Taxe spéciale", desc: "TEOM, taxe GEMAPI, et autres taxes additionnelles" },
              ].map((item, i) => (
                <div key={i} className="flex gap-3 items-start bg-card border border-border rounded-lg p-3">
                  <Percent className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground text-sm">{item.label}</p>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Exemple de calcul concret
            </h2>
            <p className="text-muted-foreground mb-4">
              Prenons un appartement de 70m² en catégorie 5, situé en banlieue parisienne :
            </p>
            <div className="bg-card border border-border rounded-xl p-6 mb-6 space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Surface pondérée (avec confort)</span><span className="font-mono text-foreground">92 m²</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Tarif catégorie 5 (1970)</span><span className="font-mono text-foreground">7,50 €/m²</span></div>
              <div className="flex justify-between text-muted-foreground border-b border-border pb-2"><span>VLC brute 1970</span><span className="font-mono text-foreground">690 €</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Coefficient actualisation 2025</span><span className="font-mono text-foreground">× 4,42</span></div>
              <div className="flex justify-between text-muted-foreground border-b border-border pb-2"><span>VLC actualisée</span><span className="font-mono text-foreground">3 050 €</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Abattement 50%</span><span className="font-mono text-foreground">1 525 €</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Taux global (commune + interco)</span><span className="font-mono text-foreground">× 38,5%</span></div>
              <div className="flex justify-between font-bold text-foreground border-t border-border pt-2"><span>Taxe foncière</span><span className="font-mono">587 €</span></div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Où trouver les informations sur votre avis ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Votre avis de taxe foncière, disponible sur <strong>impots.gouv.fr</strong>, contient toutes les informations nécessaires :
            </p>
            <ul className="space-y-2 mb-6 text-muted-foreground">
              <li>• <strong>Base nette d'imposition</strong> : la VLC après abattement, c'est le chiffre clé à vérifier</li>
              <li>• <strong>Taux d'imposition</strong> : commune, intercommunalité, taxes spéciales</li>
              <li>• <strong>Cotisation</strong> : le montant à payer pour chaque collectivité</li>
              <li>• <strong>Frais de gestion</strong> : 3% ou 8% selon le type de taxe</li>
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les leviers pour réduire votre taxe foncière
            </h2>
            <p className="text-muted-foreground mb-4">
              Vous ne pouvez pas agir sur les taux d'imposition (votés par les élus), mais vous pouvez contester la <strong>base d'imposition</strong> si elle comporte des erreurs. C'est là que se trouvent les économies potentielles :
            </p>
            <ul className="space-y-2 mb-6 text-muted-foreground">
              <li>• Corriger une surface pondérée surévaluée</li>
              <li>• Faire reclasser votre bien dans une catégorie inférieure</li>
              <li>• Supprimer des éléments de confort inexistants</li>
              <li>• Demander une exonération (construction neuve, rénovation énergétique...)</li>
            </ul>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">Votre taxe foncière est-elle juste ?</h3>
              <p className="text-muted-foreground mb-4">Analyse gratuite, résultat immédiat. Commission uniquement si vous économisez.</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier mon calcul <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Articles connexes
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Valeur Locative Cadastrale : Tout Comprendre", href: "/guide/valeur-locative-cadastrale" },
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Exonérations de Taxe Foncière", href: "/guide/exoneration-taxe-fonciere" },
                { title: "Ma Taxe Foncière est Trop Élevée", href: "/guide/taxe-fonciere-trop-elevee" },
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
