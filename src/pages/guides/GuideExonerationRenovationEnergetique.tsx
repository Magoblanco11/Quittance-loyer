import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, Leaf, AlertTriangle, HelpCircle, Calculator } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "L'exonération est-elle automatique après des travaux de rénovation ?",
    answer: "Non. Elle n'est ni automatique ni universelle. Deux conditions doivent être réunies simultanément : la commune ou l'intercommunalité doit avoir délibéré pour l'accorder, et le propriétaire doit en faire la demande explicite dans un délai strict auprès du service des impôts des particuliers. Passer ce délai, le droit est définitivement perdu pour l'année concernée."
  },
  {
    question: "L'exonération est-elle de 50 % ou de 100 % ?",
    answer: "Cela dépend exclusivement de la délibération de votre collectivité locale. Certaines communes accordent 50 %, d'autres 100 %, d'autres encore rien du tout. Il n'existe pas de taux national uniforme — c'est une faculté offerte aux collectivités, pas une obligation."
  },
  {
    question: "Quels travaux ouvrent droit à l'exonération ?",
    answer: "Les travaux doivent porter sur des équipements ou matériaux favorisant les économies d'énergie selon une liste réglementaire : isolation thermique, systèmes de chauffage performants, production d'énergie renouvelable, notamment. Un seuil minimal de dépenses par mètre carré doit être atteint, et les travaux doivent être réalisés par des professionnels certifiés RGE."
  },
  {
    question: "L'exonération s'applique-t-elle sur toute la taxe foncière ?",
    answer: "Elle s'applique sur la part communale et intercommunale de la taxe foncière — pas nécessairement sur la totalité de l'avis. La TEOM et les autres taxes additionnelles peuvent rester dues. L'économie réelle dépend du poids relatif de la part communale dans votre imposition totale."
  },
  {
    question: "Peut-on cumuler plusieurs exonérations ?",
    answer: "Les dispositifs d'exonération peuvent parfois se superposer — rénovation énergétique, construction neuve, situation personnelle (senior, handicap) — mais les règles de cumul sont strictes et varient selon les collectivités. Une analyse au cas par cas est nécessaire pour déterminer le bénéfice maximal applicable."
  },
];

export default function GuideExonerationRenovationEnergetique() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Exonération Taxe Foncière Rénovation Énergétique 2026 — Art. 1383-0 B CGI"
        description="Travaux de rénovation énergétique et taxe foncière : jusqu'à 100 % d'exonération pendant 3 ans si votre commune a délibéré. Conditions, pièges et vérification gratuite."
      />
      <SchemaOrg
        type="Article"
        data={{
          headline: "Exonération Taxe Foncière Rénovation Énergétique 2026 — Art. 1383-0 B CGI",
          datePublished: "2026-06-09",
          dateModified: "2026-06-09",
          url: `${DOMAIN}/guide/exoneration-renovation-energetique`,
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
            { name: "Exonération rénovation énergétique", url: `${DOMAIN}/guide/exoneration-renovation-energetique` },
          ],
        }}
      />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb
            items={[
              { label: "Guides", href: "/guides" },
              { label: "Exonération rénovation énergétique" },
            ]}
          />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Exonération Taxe Foncière après Rénovation Énergétique : ce que la loi prévoit
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              L'article 1383-0 B du CGI permet aux collectivités locales d'accorder une <strong>exonération partielle ou totale de taxe foncière pendant 3 ans</strong> aux propriétaires ayant réalisé certains travaux d'économies d'énergie. Un avantage fiscal souvent méconnu — et fréquemment manqué faute de démarche dans les délais.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Leaf className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Vérifiez si vous êtes éligible</p>
                  <p className="text-muted-foreground text-sm mb-3">
                    Notre simulateur détermine si votre commune a délibéré et calcule l'économie potentielle sur 3 ans.
                  </p>
                  <Link to="/exoneration-renovation">
                    <Button size="sm" className="gap-1">
                      Tester mon éligibilité <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Le principe : une faculté des collectivités, pas un droit automatique
            </h2>
            <p className="text-muted-foreground mb-4">
              Contrairement à ce que son nom pourrait laisser croire, l'exonération pour rénovation énergétique <strong>n'est pas un droit universel</strong>. La loi autorise les communes et intercommunalités à l'accorder — elle ne les y oblige pas. Résultat : selon votre lieu de résidence, vous pouvez bénéficier d'une exonération de 50 %, de 100 %… ou de rien du tout.
            </p>
            <p className="text-muted-foreground mb-6">
              Cette fragmentation géographique est la première source de confusion. Des propriétaires ayant réalisé des travaux identiques obtiendront des résultats radicalement différents selon leur commune — sans que rien sur leur avis fiscal ne les alerte sur ce droit potentiel.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Durée et assiette de l'exonération
            </h2>
            <p className="text-muted-foreground mb-4">
              Lorsqu'elle est accordée, l'exonération court sur <strong>5 années consécutives</strong> à compter du 1er janvier suivant l'achèvement des travaux. Elle porte sur la part communale et intercommunale de la taxe foncière — ce qui représente généralement la majeure partie de l'imposition totale, mais pas la totalité.
            </p>
            <p className="text-muted-foreground mb-6">
              L'économie réelle dépend donc de trois facteurs combinés : le taux décidé par votre collectivité, le poids de la part communale dans votre taxe, et la durée restante si les travaux ont été réalisés il y a plusieurs années.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Quels travaux sont concernés ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Le dispositif vise les investissements favorisant les économies d'énergie : isolation thermique des parois, menuiseries performantes, systèmes de chauffage et de production d'eau chaude à haute efficacité énergétique, ou recours aux énergies renouvelables.
            </p>
            <p className="text-muted-foreground mb-4">
              La liste précise des équipements et matériaux éligibles, ainsi que les seuils de dépenses à atteindre par mètre carré, sont définis par décret. <strong>La qualification RGE de l'entreprise réalisant les travaux est une condition sine qua non</strong> — des travaux similaires réalisés par une entreprise non certifiée seraient exclus du bénéfice.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-amber-900 mb-1">Un délai court et non prorogeable</p>
                  <p className="text-amber-800 text-sm">
                    La demande d'exonération doit être déposée auprès du service des impôts des particuliers dans un délai strict après l'achèvement des travaux. Passé ce délai, le droit à l'exonération pour l'année concernée est définitivement perdu — l'administration n'accepte pas de demande tardive, même justifiée.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Pourquoi tant de propriétaires passent à côté
            </h2>
            <p className="text-muted-foreground mb-4">
              Plusieurs facteurs expliquent que ce dispositif reste largement sous-utilisé malgré son potentiel :
            </p>
            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-2 text-muted-foreground">
                <span className="text-primary font-bold mt-0.5">·</span>
                <span><strong className="text-foreground">Absence d'information proactive :</strong> ni l'administration fiscale ni les communes n'informent systématiquement les propriétaires de leur droit potentiel après des travaux.</span>
              </li>
              <li className="flex items-start gap-2 text-muted-foreground">
                <span className="text-primary font-bold mt-0.5">·</span>
                <span><strong className="text-foreground">Opacité sur les délibérations locales :</strong> déterminer si sa commune a voté l'exonération nécessite de consulter des sources non centralisées — les délibérations des conseils municipaux ne sont pas regroupées dans un registre accessible en ligne.</span>
              </li>
              <li className="flex items-start gap-2 text-muted-foreground">
                <span className="text-primary font-bold mt-0.5">·</span>
                <span><strong className="text-foreground">Complexité des justificatifs :</strong> les pièces à fournir — factures détaillées, attestations de qualification, descriptif technique — sont précises et ne supportent pas l'approximation.</span>
              </li>
              <li className="flex items-start gap-2 text-muted-foreground">
                <span className="text-primary font-bold mt-0.5">·</span>
                <span><strong className="text-foreground">Risque d'erreur sur l'assiette :</strong> même lorsque l'exonération est accordée, la base de calcul peut être erronée si la valeur locative cadastrale initiale est elle-même inexacte — annulant en partie le bénéfice attendu.</span>
              </li>
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Rénovation et valeur locative : un angle souvent négligé
            </h2>
            <p className="text-muted-foreground mb-4">
              Des travaux de rénovation importants peuvent également modifier la valeur locative cadastrale de votre bien — à la hausse si vous avez ajouté des éléments de confort, ou à la baisse si des éléments existants ont été corrigés. Cette évolution peut compenser, voire dépasser, le bénéfice de l'exonération.
            </p>
            <p className="text-muted-foreground mb-6">
              C'est pourquoi une analyse complète — exonération Art. 1383-0 B <em>et</em> recalcul de la valeur locative — produit les résultats les plus significatifs. Les deux leviers sont indépendants mais complémentaires.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mt-8">
              <div className="flex items-start gap-3">
                <Calculator className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Analyse complète : exonération + recalcul VLC</p>
                  <p className="text-muted-foreground text-sm mb-3">
                    MaTaxeFoncière.fr vérifie simultanément votre éligibilité à l'exonération rénovation et la justesse de votre valeur locative cadastrale. Nous prenons en charge les démarches dans leur intégralité — commission uniquement en cas de succès.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link to="/exoneration-renovation">
                      <Button size="sm" className="gap-1">
                        Vérifier l'exonération rénovation <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Link to="/taxe-fonciere">
                      <Button variant="outline" size="sm" className="gap-1">
                        Recalculer ma taxe foncière <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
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
                <Link to="/guide/exoneration-taxe-fonciere" className="text-sm text-primary hover:underline">
                  Toutes les exonérations de taxe foncière →
                </Link>
                <Link to="/guide/taxe-fonciere-2026" className="text-sm text-primary hover:underline">
                  Taxe foncière 2026 →
                </Link>
                <Link to="/guide/contester-taxe-fonciere" className="text-sm text-primary hover:underline">
                  Contester sa taxe foncière →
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
