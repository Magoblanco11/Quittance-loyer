import { useParams, Link, Navigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, MapPin, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import { getDepartementBySlug } from "@/data/departements";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

export default function DepartementPage() {
  const { dept } = useParams<{ dept: string }>();
  const data = getDepartementBySlug(dept ?? "");

  if (!data) return <Navigate to="/taxe-fonciere" replace />;

  const title = `Taxe Foncière ${data.nom} (${data.code}) — Vérifiez`;
  const description = `30% des avis de taxe foncière dans le ${data.nomComplet} contiennent des erreurs. Vérifiez gratuitement et contestez automatiquement. ${data.descriptionLocale}`;
  const url = `${DOMAIN}/taxe-fonciere/${data.slug}`;

  const exempleVLC = Math.round(data.exempleSurface * 7.5 * 4.42);
  const exempleRevenuCadastral = Math.round(exempleVLC * 0.5);
  const exempleTaxe = Math.round(exempleRevenuCadastral * (data.tauxExemple / 100));
  const exempleTEOM = Math.round(exempleRevenuCadastral * (data.tauxTEOMExemple / 100));

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title={title}
        description={description}
      />
      <SchemaOrg type="Service" data={{
        name: `Contestation de taxe foncière — ${data.nom}`,
        serviceType: "Contestation de taxe foncière",
        description,
        areaServed: {
          "@type": "AdministrativeArea",
          "name": data.nom,
          "containedInPlace": { "@type": "Country", "name": "France" }
        }
      }} />
      <SchemaOrg type="FAQPage" data={{ items: data.faqLocale }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Taxe Foncière", url: `${DOMAIN}/taxe-fonciere` },
          { name: data.nom, url }
        ]
      }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Taxe Foncière", href: "/taxe-fonciere" },
            { label: data.nom }
          ]} />

          <div className="mb-10">
            <div className="flex items-center gap-2 text-muted-foreground mb-3">
              <MapPin className="w-5 h-5 text-primary" />
              <span>{data.region} — Département {data.code}</span>
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Taxe Foncière {data.nom} ({data.code}) : Vérifiez si Vous Payez Trop
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              {data.contexteFiscal}
            </p>
          </div>

          {/* CTA principal */}
          <div className="bg-gradient-to-r from-primary/10 to-success/10 border border-primary/20 rounded-2xl p-6 mb-10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-bold text-foreground text-lg">30% des avis contiennent une erreur</p>
              <p className="text-sm text-muted-foreground">Analyse gratuite en 5 minutes — sans engagement</p>
            </div>
            <Button variant="success" asChild size="lg" className="flex-shrink-0">
              <Link to="/taxe-fonciere">
                Vérifier mon bien dans le {data.code}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </div>

          <article className="prose prose-lg max-w-none space-y-8">

            {/* Taux locaux */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-primary" />
                Taux de taxe foncière dans le {data.nomComplet}
              </h2>
              <p className="text-muted-foreground mb-4">
                {data.descriptionLocale}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-border rounded-xl overflow-hidden not-prose">
                  <thead>
                    <tr className="bg-secondary">
                      <th className="text-left p-3 font-semibold text-foreground border-b border-border">Indicateur</th>
                      <th className="text-left p-3 font-semibold text-foreground border-b border-border">Valeur {data.nomComplet}</th>
                      <th className="text-left p-3 font-semibold text-foreground border-b border-border">Nationale (référence)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-background">
                      <td className="p-3 font-medium text-foreground border-b border-border">Taux communal minimum</td>
                      <td className="p-3 text-primary font-bold border-b border-border">{data.tauxCommunalMin}%</td>
                      <td className="p-3 text-muted-foreground border-b border-border">10%</td>
                    </tr>
                    <tr className="bg-secondary/30">
                      <td className="p-3 font-medium text-foreground border-b border-border">Taux communal maximum</td>
                      <td className="p-3 text-primary font-bold border-b border-border">{data.tauxCommunalMax}%</td>
                      <td className="p-3 text-muted-foreground border-b border-border">65%</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="p-3 font-medium text-foreground border-b border-border">Taux exemple ({data.villeChef})</td>
                      <td className="p-3 text-primary font-bold border-b border-border">~{data.tauxExemple}%</td>
                      <td className="p-3 text-muted-foreground border-b border-border">~30% (médiane)</td>
                    </tr>
                    <tr className="bg-secondary/30">
                      <td className="p-3 font-medium text-foreground border-b border-border">TEOM exemple ({data.villeChef})</td>
                      <td className="p-3 text-primary font-bold border-b border-border">~{data.tauxTEOMExemple}%</td>
                      <td className="p-3 text-muted-foreground border-b border-border">~10% (médiane)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Source : DGFIP — données de fiscalité locale. Les taux exacts sont récupérés en temps réel par notre simulateur via l'API data.economie.gouv.fr.
              </p>
            </section>

            {/* Exemple de calcul */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Exemple de calcul pour un bien à {data.villeChef}
              </h2>
              <p className="text-muted-foreground mb-4">
                Voici un exemple illustratif pour un appartement type de {data.exempleSurface} m² à {data.villeChef}, en catégorie cadastrale 5 (assez confortable). Les montants réels dépendent des caractéristiques précises de chaque bien et des taux communaux en vigueur.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-border rounded-xl overflow-hidden not-prose">
                  <thead>
                    <tr className="bg-secondary">
                      <th className="text-left p-3 font-semibold text-foreground border-b border-border">Étape</th>
                      <th className="text-right p-3 font-semibold text-foreground border-b border-border">Valeur indicative</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-background">
                      <td className="p-3 text-foreground border-b border-border">Surface pondérée estimée</td>
                      <td className="p-3 text-right text-foreground border-b border-border">~{Math.round(data.exempleSurface * 1.2)} m²</td>
                    </tr>
                    <tr className="bg-secondary/30">
                      <td className="p-3 text-foreground border-b border-border">VLC actualisée 2025</td>
                      <td className="p-3 text-right text-primary font-bold border-b border-border">~{exempleVLC.toLocaleString('fr-FR')} €</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="p-3 text-foreground border-b border-border">Revenu cadastral (VLC × 50%)</td>
                      <td className="p-3 text-right text-primary font-bold border-b border-border">~{exempleRevenuCadastral.toLocaleString('fr-FR')} €</td>
                    </tr>
                    <tr className="bg-secondary/30">
                      <td className="p-3 text-foreground border-b border-border">Taxe foncière (× {data.tauxExemple}%)</td>
                      <td className="p-3 text-right text-primary font-bold border-b border-border">~{exempleTaxe.toLocaleString('fr-FR')} €</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="p-3 text-foreground border-b border-border">TEOM estimée (× {data.tauxTEOMExemple}%)</td>
                      <td className="p-3 text-right border-b border-border">~{exempleTEOM.toLocaleString('fr-FR')} €</td>
                    </tr>
                    <tr className="bg-success/10">
                      <td className="p-3 font-bold text-foreground border-b border-border">Total estimé</td>
                      <td className="p-3 text-right font-bold text-success border-b border-border">~{(exempleTaxe + exempleTEOM).toLocaleString('fr-FR')} €/an</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 mt-4">
                <p className="text-sm text-foreground">
                  <strong>Important :</strong> ce calcul est illustratif. Le montant réel dépend des caractéristiques cadastrales précises de votre bien. Notre simulateur gratuit effectue le calcul exact selon la méthode officielle DGFIP pour votre adresse spécifique dans le {data.nomComplet}.
                </p>
              </div>
            </section>

            {/* Erreurs fréquentes */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-warning" />
                Erreurs cadastrales fréquentes dans le {data.nomComplet}
              </h2>
              <p className="text-muted-foreground mb-4">
                Comme dans toute la France, les bases cadastrales du {data.nomComplet} ont été établies en 1970 et n'ont jamais été vérifiées systématiquement. Les 4 erreurs les plus fréquentes sont :
              </p>
              <ul className="space-y-3 not-prose">
                {[
                  { titre: "Surface pondérée surévaluée", detail: "Pièces comptées en double, coefficients de pondération mal appliqués pour les annexes et dépendances." },
                  { titre: "Catégorie cadastrale trop élevée", detail: "Classement en catégorie 3 ou 4 pour un bien qui devrait être en catégorie 5 ou 6 au regard de son état en 1970." },
                  { titre: "Éléments de confort fictifs", detail: "Baignoire, WC, chauffage central comptabilisés alors qu'ils n'existaient pas en 1970 ou ont été supprimés." },
                  { titre: "Coefficient de situation erroné", detail: "Nuisances (route, voie ferrée, vis-à-vis) non prises en compte dans le coefficient de situation particulière." }
                ].map((e) => (
                  <li key={e.titre} className="flex gap-3 p-4 bg-card border border-border rounded-xl">
                    <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-foreground">{e.titre}</span>
                      <p className="text-sm text-muted-foreground mt-1">{e.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Procédure */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Comment contester sa taxe foncière dans le {data.nomComplet} ?
              </h2>
              <p className="text-muted-foreground mb-4">
                La procédure est identique sur tout le territoire national. Elle est encadrée par l'article L.190 du Livre des Procédures Fiscales.
              </p>
              <ol className="space-y-4 not-prose">
                {[
                  { n: 1, titre: "Analyse gratuite (5 min)", detail: `Notre simulateur recalcule votre VLC selon la méthode officielle DGFIP pour votre bien à ${data.villeChef} ou dans le ${data.nomComplet}.` },
                  { n: 2, titre: "Détection des erreurs", detail: "L'algorithme compare votre base d'imposition déclarée avec le recalcul officiel. Si un écart significatif est détecté, il est quantifié." },
                  { n: 3, titre: "Constitution du dossier", detail: "La plateforme génère automatiquement la lettre de réclamation contentieuse avec les références légales précises (Art. L.190 LPF, R*.196-2 LPF)." },
                  { n: 4, titre: "Envoi au SIP compétent", detail: `Après signature de votre mandat, le dossier est transmis au Service des Impôts des Particuliers compétent pour votre bien dans le ${data.nomComplet}. Délai de réponse : 2 à 6 mois.` }
                ].map((step) => (
                  <li key={step.n} className="flex gap-4 p-4 bg-card border border-border rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold flex-shrink-0 text-sm">{step.n}</div>
                    <div>
                      <span className="font-semibold text-foreground">{step.titre}</span>
                      <p className="text-sm text-muted-foreground mt-1">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-6">
                <p className="text-sm text-muted-foreground mb-3">
                  <strong>Délai légal :</strong> vous pouvez contester jusqu'au 31 décembre de l'année suivant la mise en recouvrement (Art. R*. 196-2 LPF).
                </p>
                <Button variant="success" asChild size="lg">
                  <Link to="/taxe-fonciere">
                    Analyser mon bien dans le {data.code}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Link>
                </Button>
              </div>
            </section>

            {/* FAQ locale */}
            <section>
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Questions fréquentes — Taxe foncière {data.nom}
              </h2>
              <div className="space-y-4 not-prose">
                {data.faqLocale.map((item) => (
                  <div key={item.question} className="p-5 bg-card border border-border rounded-xl">
                    <h3 className="font-semibold text-foreground mb-2">{item.question}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>

          </article>

          {/* CTA final */}
          <div className="mt-12 bg-gradient-to-r from-primary/10 to-success/10 border border-primary/20 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-3">
              Vérifiez votre taxe foncière dans le {data.nomComplet}
            </h2>
            <p className="text-muted-foreground mb-6">
              Analyse gratuite • Commission 30% uniquement si succès • 101 départements couverts
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="success" asChild size="lg">
                <Link to="/taxe-fonciere">
                  Analyser gratuitement
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/guide/contester-taxe-fonciere">Lire le guide complet</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
