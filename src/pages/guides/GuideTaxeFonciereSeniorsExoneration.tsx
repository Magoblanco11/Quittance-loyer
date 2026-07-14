import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, CheckCircle2, Users, Calendar, Euro, AlertCircle } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

export default function GuideTaxeFonciereSeniorsExoneration() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="À Quel Âge On Ne Paye Plus la Taxe Foncière ? Guide Seniors 2026"
        description="Exonération de taxe foncière pour seniors : conditions à 65 ans, 75 ans, plafonds de revenus 2026, ASPA, ASI, AAH. Guide complet et démarches pour ne plus payer."
      />
      <SchemaOrg
        type="Article"
        data={{
          headline: "À Quel Âge On Ne Paye Plus la Taxe Foncière ? Guide Seniors",
          datePublished: "2026-06-08",
          dateModified: "2026-06-08",
          url: `${DOMAIN}/guide/taxe-fonciere-seniors-exoneration`,
          author: { "@type": "Organization", name: "MaTaxeFoncière.fr" },
        }}
      />
      <SchemaOrg
        type="BreadcrumbList"
        data={{
          items: [
            { name: "Accueil", url: DOMAIN },
            { name: "Guides", url: `${DOMAIN}/guides` },
            { name: "Exonération Seniors", url: `${DOMAIN}/guide/taxe-fonciere-seniors-exoneration` },
          ],
        }}
      />
      <SchemaOrg
        type="FAQPage"
        data={{
          questions: [
            {
              question: "À quel âge on ne paye plus la taxe foncière ?",
              answer:
                "À partir de 75 ans au 1er janvier de l'année d'imposition, vous êtes totalement exonéré de taxe foncière sur votre résidence principale, à condition que votre revenu fiscal de référence (RFR) ne dépasse pas les plafonds fixés à l'article 1417-I du CGI. Entre 65 et 75 ans, vous bénéficiez d'un dégrèvement de 100€ sous les mêmes conditions de revenus.",
            },
            {
              question: "Quel est le plafond de revenus pour l'exonération seniors en 2026 ?",
              answer:
                "Pour les revenus 2025 imposés en 2026, le plafond du RFR est d'environ 12 704€ pour la 1ère part de quotient familial, majoré de 3 393€ par demi-part supplémentaire (montants indexés chaque année, métropole).",
            },
            {
              question: "Les bénéficiaires de l'ASPA paient-ils la taxe foncière ?",
              answer:
                "Non. Les titulaires de l'ASPA (allocation de solidarité aux personnes âgées) ou de l'ASI (allocation supplémentaire d'invalidité) sont exonérés de plein droit de taxe foncière sur leur résidence principale, sans condition d'âge ni de revenus.",
            },
          ],
        }}
      />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb
            items={[{ label: "Guides" }, { label: "Exonération Taxe Foncière Seniors" }]}
          />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              À Quel Âge On Ne Paye Plus la Taxe Foncière ?
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              C'est la question que se posent des milliers de retraités chaque année. La réponse dépend de votre <strong>âge</strong>, de vos <strong>revenus</strong> et de votre <strong>situation</strong>. Voici le guide complet des exonérations et dégrèvements de taxe foncière pour les seniors en 2026.
            </p>

            <div className="bg-success/10 border border-success/30 rounded-xl p-6 mb-8">
              <p className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                Réponse rapide
              </p>
              <p className="text-muted-foreground">
                <strong>À 75 ans</strong>, vous êtes totalement exonéré de taxe foncière sur votre résidence principale si votre revenu fiscal de référence ne dépasse pas certains plafonds (article 1391 du CGI). <strong>Entre 65 et 75 ans</strong>, vous bénéficiez d'un dégrèvement automatique de 100€ sous les mêmes conditions de revenus.
              </p>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Exonération totale à partir de 75 ans
            </h2>
            <p className="text-muted-foreground mb-4">
              L'<strong>article 1391 du Code Général des Impôts</strong> prévoit une exonération totale de taxe foncière sur la résidence principale pour les personnes âgées d'au moins 75 ans au 1er janvier de l'année d'imposition.
            </p>
            <div className="space-y-2 mb-6">
              {[
                "Avoir 75 ans révolus au 1er janvier de l'année d'imposition",
                "Occuper le logement comme résidence principale (seul, avec son conjoint, ou avec des personnes à charge)",
                "Respecter les plafonds de revenu fiscal de référence (art. 1417-I CGI)",
                "L'exonération s'étend à la taxe d'habitation sur les résidences secondaires (THRS) dans certains cas",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Plafonds de revenu fiscal de référence 2026
            </h2>
            <p className="text-muted-foreground mb-4">
              Pour les revenus de 2025 imposés en 2026, les plafonds applicables en métropole (art. 1417-I CGI) sont les suivants :
            </p>
            <div className="overflow-x-auto mb-6">
              <table className="w-full border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-3 text-left">Composition du foyer</th>
                    <th className="border border-border p-3 text-left">Plafond RFR (métropole)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-3">1 part (personne seule)</td>
                    <td className="border border-border p-3 font-semibold">~ 12 704€</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-3">1,5 part</td>
                    <td className="border border-border p-3 font-semibold">~ 16 097€</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-3">2 parts (couple)</td>
                    <td className="border border-border p-3 font-semibold">~ 19 490€</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-3">Demi-part supplémentaire</td>
                    <td className="border border-border p-3 font-semibold">+ 3 393€</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground italic mb-6">
              Ces plafonds sont réévalués chaque année selon l'inflation. Plafonds majorés pour les DOM. Source : DGFiP.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Dégrèvement de 100€ entre 65 et 75 ans
            </h2>
            <p className="text-muted-foreground mb-4">
              L'<strong>article 1391 B du CGI</strong> accorde un <strong>dégrèvement automatique de 100€</strong> sur la taxe foncière de la résidence principale aux contribuables âgés de plus de 65 ans et de moins de 75 ans au 1er janvier de l'année d'imposition, sous réserve de respecter les mêmes plafonds de RFR que pour l'exonération totale.
            </p>
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-6">
              <div className="flex items-start gap-3">
                <Euro className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-2">Bon à savoir</p>
                  <p className="text-muted-foreground text-sm">
                    Ce dégrèvement est appliqué <strong>automatiquement par l'administration fiscale</strong> sur la base des informations transmises dans votre déclaration de revenus. Vérifiez le montant indiqué sur votre avis de taxe foncière : la mention "Dégrèvement de 100€ (65-75 ans)" doit apparaître.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Exonération sans condition d'âge : ASPA et ASI
            </h2>
            <p className="text-muted-foreground mb-4">
              Les bénéficiaires de l'<strong>Allocation de Solidarité aux Personnes Âgées (ASPA)</strong> — ex-minimum vieillesse — et de l'<strong>Allocation Supplémentaire d'Invalidité (ASI)</strong> sont <strong>exonérés de plein droit</strong> de taxe foncière sur leur résidence principale, <em>sans condition d'âge ni de revenus</em> (article 1390 du CGI).
            </p>
            <div className="space-y-4 mb-6">
              {[
                {
                  icon: Users,
                  title: "ASPA (Allocation de Solidarité aux Personnes Âgées)",
                  desc: "Versée à partir de 65 ans (ou 60 ans en cas d'inaptitude au travail) aux personnes disposant de faibles revenus. Exonération totale et automatique.",
                },
                {
                  icon: Users,
                  title: "ASI (Allocation Supplémentaire d'Invalidité)",
                  desc: "Versée aux titulaires d'une pension d'invalidité qui n'ont pas encore l'âge requis pour l'ASPA. Exonération totale et automatique.",
                },
                {
                  icon: Users,
                  title: "AAH (Allocation aux Adultes Handicapés)",
                  desc: "Les titulaires de l'AAH bénéficient de l'exonération totale, mais sous condition de respecter les plafonds de RFR de l'art. 1417-I CGI.",
                },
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
              Plafonnement à 50% du revenu (toutes situations)
            </h2>
            <p className="text-muted-foreground mb-4">
              Indépendamment de l'âge, l'<strong>article 1391 B ter du CGI</strong> prévoit un plafonnement de la taxe foncière de la résidence principale à <strong>50% des revenus du foyer fiscal</strong>. Si votre taxe foncière dépasse ce seuil, la différence est dégrevée. Conditions :
            </p>
            <ul className="space-y-2 mb-6 text-muted-foreground list-disc list-inside">
              <li>RFR inférieur à un plafond spécifique (environ 29 815€ pour 1 part en 2026)</li>
              <li>Non assujetti à l'IFI</li>
              <li>Habiter la résidence principale</li>
              <li>Le dégrèvement n'est <strong>pas automatique</strong> — il faut en faire la demande</li>
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Maintien des exonérations malgré un dépassement de revenus
            </h2>
            <p className="text-muted-foreground mb-4">
              Si vous bénéficiez de l'exonération depuis plusieurs années et que vos revenus dépassent désormais légèrement les plafonds, l'<strong>article 1391 B bis du CGI</strong> prévoit un <strong>maintien temporaire</strong> :
            </p>
            <div className="bg-card border border-border rounded-lg p-4 mb-6">
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li><strong>Année N</strong> : exonération totale maintenue</li>
                <li><strong>Année N+1</strong> : exonération sur 2/3 de la valeur locative</li>
                <li><strong>Année N+2</strong> : exonération sur 1/3 de la valeur locative</li>
                <li><strong>Année N+3</strong> : retour à la taxation normale</li>
              </ul>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment vérifier et obtenir l'exonération ?
            </h2>
            <ol className="space-y-3 mb-6 text-muted-foreground list-decimal list-inside">
              <li><strong>Vérifiez votre avis de taxe foncière</strong> : la mention "Exonération art. 1391 CGI" ou "Dégrèvement art. 1391 B CGI" doit y figurer si vous êtes éligible.</li>
              <li><strong>Si l'exonération manque</strong>, déposez une réclamation auprès de votre Service des Impôts des Particuliers (SIP) avant le <strong>31 décembre de l'année suivant la mise en recouvrement</strong>.</li>
              <li><strong>Joignez les justificatifs</strong> : avis d'imposition (revenus), notification ASPA/ASI/AAH le cas échéant, justificatif de domicile.</li>
              <li><strong>Pour le plafonnement à 50%</strong>, utilisez le formulaire 2041-DPTF-SD disponible sur impots.gouv.fr.</li>
            </ol>

            <div className="bg-warning/5 border border-warning/30 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-warning mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-2">Attention au piège des résidences secondaires</p>
                  <p className="text-muted-foreground text-sm">
                    Les exonérations seniors ne s'appliquent qu'à votre <strong>résidence principale</strong>. Sur une résidence secondaire, vous restez redevable de la taxe foncière complète, et potentiellement de la <Link to="/taxe-habitation-secondaire" className="text-primary underline">taxe d'habitation sur résidence secondaire (THRS)</Link>.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">
                Votre taxe foncière vous semble trop élevée ?
              </h3>
              <p className="text-muted-foreground mb-4">
                Au-delà des exonérations seniors, près de 30% des avis comportent des erreurs de valeur locative cadastrale. Vérifiez gratuitement votre situation.
              </p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier ma taxe foncière <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">Articles connexes</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Toutes les Exonérations de Taxe Foncière", href: "/guide/exoneration-taxe-fonciere" },
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Comment Lire son Avis de Taxe Foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
                { title: "Ma Taxe Foncière est Trop Élevée", href: "/guide/taxe-fonciere-trop-elevee" },
              ].map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors"
                >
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
