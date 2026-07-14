import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, AlertTriangle, CheckCircle2, HelpCircle, Users } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "Le locataire doit-il payer la taxe foncière ?",
    answer: "Non. La taxe foncière sur les propriétés bâties (TFPB) est due uniquement par le propriétaire ou l'usufruitier au 1er janvier de l'année d'imposition (Art. 1415 CGI). Le locataire n'en est jamais redevable directement, quelle que soit la mention dans le bail."
  },
  {
    question: "Un propriétaire peut-il refacturer la taxe foncière à son locataire ?",
    answer: "Non, pour les logements à usage d'habitation. La loi du 6 juillet 1989 protège les locataires : la taxe foncière ne figure pas dans la liste des charges locatives récupérables. Un bailleur qui tenterait de la récupérer s'exposerait à une action en répétition de l'indu."
  },
  {
    question: "La TEOM est-elle à la charge du locataire ?",
    answer: "La taxe d'enlèvement des ordures ménagères (TEOM), bien qu'adossée à la taxe foncière, est une charge locative récupérable. C'est la seule partie de l'avis de taxe foncière que le propriétaire bailleur peut légalement refacturer à son locataire, sous réserve d'en justifier le montant réel."
  },
  {
    question: "En cas de vente en cours d'année, qui paie la taxe foncière ?",
    answer: "Légalement, c'est le propriétaire au 1er janvier qui est redevable de la totalité. En pratique, les actes de vente prévoient souvent un prorata amiable entre acquéreur et vendeur. Mais vis-à-vis de l'administration fiscale, c'est le vendeur qui reste l'unique débiteur légal."
  },
  {
    question: "Mon propriétaire m'a répercuté la taxe foncière. Que faire ?",
    answer: "Si vous êtes locataire d'un logement d'habitation et que votre propriétaire vous facture la taxe foncière (hors TEOM), cette charge est illégale. Vous pouvez en demander le remboursement. Pour la TEOM, vérifiez qu'elle correspond bien au montant réel figurant sur l'avis fiscal."
  },
];

export default function GuideTaxeFonciereLocataire() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Taxe Foncière : Locataire ou Propriétaire, Qui Doit Payer ?"
        description="La taxe foncière est due uniquement par le propriétaire (Art. 1415 CGI). Locataire jamais redevable — sauf TEOM. Droits, exceptions et cas particuliers."
      />
      <SchemaOrg
        type="Article"
        data={{
          headline: "Taxe Foncière : Locataire ou Propriétaire, Qui Doit Payer ?",
          datePublished: "2026-06-09",
          dateModified: "2026-06-09",
          url: `${DOMAIN}/guide/taxe-fonciere-locataire`,
          author: { "@type": "Organization", name: "MaTaxeFoncière.fr" },
        }}
      />
      <SchemaOrg
        type="FAQPage"
        data={{ items: faqItems }}
      />
      <SchemaOrg
        type="BreadcrumbList"
        data={{
          items: [
            { name: "Accueil", url: DOMAIN },
            { name: "Guides", url: `${DOMAIN}/guides` },
            { name: "Taxe foncière locataire ou propriétaire", url: `${DOMAIN}/guide/taxe-fonciere-locataire` },
          ],
        }}
      />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb
            items={[
              { label: "Guides", href: "/guides" },
              { label: "Locataire ou propriétaire ?" },
            ]}
          />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Taxe Foncière : Locataire ou Propriétaire, Qui Doit Payer ?
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La réponse est sans équivoque dans la loi : <strong>seul le propriétaire paie la taxe foncière</strong>. Pourtant, la frontière est moins nette qu'il n'y paraît — notamment pour la TEOM — et de nombreux avis contiennent des erreurs qui gonflent inutilement la facture.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Propriétaire ? Vérifiez que votre taxe est correcte</p>
                  <p className="text-muted-foreground text-sm mb-3">
                    30 % des avis de taxe foncière contiennent des erreurs de calcul. Notre simulateur détecte les anomalies en 5 minutes.
                  </p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Lancer l'analyse gratuite <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Ce que dit la loi : le propriétaire, unique redevable
            </h2>
            <p className="text-muted-foreground mb-4">
              L'article 1415 du Code Général des Impôts est explicite : la taxe foncière sur les propriétés bâties (TFPB) est due par le <strong>propriétaire ou l'usufruitier du bien au 1er janvier de l'année d'imposition</strong>. Peu importe que le bien soit occupé, loué ou vacant — c'est la situation au premier jour de l'année qui détermine le redevable.
            </p>
            <p className="text-muted-foreground mb-6">
              Un locataire qui emménage en mars, en juillet ou même en décembre ne doit rien pour cette taxe. Inversement, un propriétaire qui vend son bien en février reste légalement redevable de la totalité de la taxe foncière pour l'année entière.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Le locataire peut-il être concerné ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Dans le cadre d'un bail d'habitation, <strong>la taxe foncière n'est pas une charge locative récupérable</strong>. Elle ne figure pas dans la liste limitative des charges que le bailleur peut imputer à son locataire. Un propriétaire qui la mentionnerait dans les charges ou dans un avenant au bail s'expose à une action en répétition de l'indu.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-amber-900 mb-1">Exception importante : la TEOM</p>
                  <p className="text-amber-800 text-sm">
                    La taxe d'enlèvement des ordures ménagères (TEOM), bien qu'elle apparaisse sur l'avis de taxe foncière, est une charge récupérable sur le locataire. C'est la seule ligne de cet avis que le bailleur peut légalement refacturer — à condition d'en justifier le montant exact.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Cas particuliers : vente, indivision, SCI
            </h2>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Vente en cours d'année</h3>
            <p className="text-muted-foreground mb-4">
              Légalement, le vendeur (propriétaire au 1er janvier) est redevable de la totalité. Les actes notariés prévoient souvent un prorata amiable au profit de l'acquéreur, mais cette convention n'est opposable qu'entre les parties — l'administration fiscale s'adresse toujours au propriétaire inscrit en début d'année.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">Indivision</h3>
            <p className="text-muted-foreground mb-4">
              En cas d'indivision, tous les co-indivisaires sont solidairement redevables de la taxe foncière. L'administration peut en réclamer le paiement intégral à n'importe lequel d'entre eux, à charge pour lui de se retourner contre les autres.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">SCI et usufruit</h3>
            <p className="text-muted-foreground mb-4">
              Lorsqu'un bien est détenu via une SCI, c'est la société qui est redevable. En cas de démembrement (usufruit/nue-propriété), c'est l'usufruitier qui doit la taxe foncière — non le nu-propriétaire.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Propriétaire bailleur : votre taxe est-elle correctement calculée ?
            </h2>
            <p className="text-muted-foreground mb-4">
              En tant que propriétaire, vous portez seul la charge fiscale — il est d'autant plus important de s'assurer que le montant réclamé est juste. La valeur locative cadastrale, base du calcul, est figée dans des données de 1970 et <strong>contient fréquemment des erreurs</strong> : surface surestimée, catégorie erronée, éléments de confort fantômes.
            </p>
            <p className="text-muted-foreground mb-4">
              Ces erreurs se cumulent d'année en année et génèrent un trop-perçu parfois significatif. La contestation est un droit, mais elle nécessite une analyse technique précise des données cadastrales et une connaissance des délais légaux — une démarche complexe à mener seul.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mt-8">
              <div className="flex items-start gap-3">
                <Users className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Nous gérons la contestation à votre place</p>
                  <p className="text-muted-foreground text-sm mb-3">
                    MaTaxeFoncière.fr recalcule votre valeur locative cadastrale, identifie les anomalies et prend en charge l'intégralité de la procédure. Aucun frais si vous n'obtenez pas de remboursement.
                  </p>
                  <Link to="/taxe-fonciere">
                    <Button variant="hero" size="sm" className="gap-1">
                      Vérifier ma taxe foncière gratuitement <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-12 mb-6 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-primary" />
              Questions fréquentes
            </h2>
            <div className="space-y-6">
              {faqItems.map((item) => (
                <div key={item.question} className="border border-border rounded-lg p-5">
                  <h3 className="font-semibold text-foreground mb-2">{item.question}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.answer}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground mb-3">Articles liés</p>
              <div className="flex flex-wrap gap-3">
                <Link to="/guide/teom-contestation" className="text-sm text-primary hover:underline">
                  TEOM : comment contester →
                </Link>
                <Link to="/guide/contester-taxe-fonciere" className="text-sm text-primary hover:underline">
                  Contester sa taxe foncière →
                </Link>
                <Link to="/faq" className="text-sm text-primary hover:underline">
                  FAQ complète →
                </Link>
              </div>
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
