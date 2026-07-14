import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, Scale, Clock, CheckCircle2, AlertCircle, Home, Calendar } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "Quelle différence entre dégrèvement, exonération et contestation ?",
    answer:
      "L'exonération supprime l'impôt à la source (avant émission de l'avis) en raison d'un statut (âge, ASPA, construction neuve). Le dégrèvement est une réduction ou un remboursement décidé après l'émission de l'avis, soit de plein droit (vacance, plafonnement des revenus, perte de récolte), soit à la suite d'une réclamation acceptée. La contestation (ou réclamation contentieuse) est la démarche par laquelle le contribuable demande une correction d'erreur — son acceptation produit un dégrèvement.",
  },
  {
    question: "Comment obtenir un dégrèvement de taxe foncière ?",
    answer:
      "Selon le motif : pour la vacance d'un logement locatif (Art. 1389 CGI), adressez une réclamation au SIP avec preuves de mise en location et durée de vacance ≥ 3 mois. Pour le plafonnement à 50% des revenus (Art. 1391 B ter CGI), déposez le formulaire 2041-DPTF-SD. Pour une erreur de calcul, une réclamation contentieuse motivée suffit. Tous les recours se font auprès du Service des Impôts des Particuliers du lieu du bien.",
  },
  {
    question: "Quel est le délai pour demander un dégrèvement ?",
    answer:
      "Le délai général de réclamation est fixé par l'article R.196-2 du Livre des Procédures Fiscales : jusqu'au 31 décembre de l'année suivant celle de la mise en recouvrement. Pour la taxe foncière 2026, vous avez donc jusqu'au 31 décembre 2027. Certains dégrèvements de plein droit (vacance d'immeuble industriel notamment) ont des délais spécifiques.",
  },
  {
    question: "Combien de temps l'administration met-elle pour répondre ?",
    answer:
      "L'administration dispose de 6 mois maximum à compter du dépôt de la réclamation (Art. L.198 A LPF). En pratique, la majorité des décisions tombent entre 2 et 4 mois. Le silence gardé au-delà de 6 mois équivaut à un rejet implicite et ouvre la voie au tribunal administratif (Art. L.199 LPF).",
  },
  {
    question: "Le dégrèvement est-il automatique ?",
    answer:
      "Seuls quelques dégrèvements sont automatiques : le dégrèvement de 100 € pour les 65–75 ans (Art. 1391 B CGI) et certaines exonérations seniors. Tous les autres dégrèvements — vacance, plafonnement 50% des revenus, perte de récolte, erreur de VLC — nécessitent une demande expresse du contribuable.",
  },
  {
    question: "Peut-on cumuler dégrèvement et exonération ?",
    answer:
      "Oui, lorsque les conditions le permettent. Par exemple, un retraité de plus de 75 ans peut bénéficier de l'exonération totale Art. 1391 CGI sur sa résidence principale et, sur un logement locatif vacant qu'il détient, obtenir un dégrèvement pour vacance Art. 1389 CGI. Les dispositifs sont indépendants.",
  },
  {
    question: "Que faire si le dégrèvement est refusé ?",
    answer:
      "L'administration doit motiver son refus. Vous disposez de 2 mois à compter de la notification pour saisir le tribunal administratif (Art. L.199 LPF). Le recours juridictionnel est gratuit mais plus technique : il est conseillé de joindre des éléments de preuve solides (rapports, factures, photos, expertise).",
  },
  {
    question: "Le dégrèvement donne-t-il droit à des intérêts moratoires ?",
    answer:
      "Oui, dans certains cas. L'article L.208 du LPF prévoit le versement d'intérêts moratoires lorsque le remboursement intervient après un délai jugé anormalement long, ou en cas de procédure contentieuse longue. Le taux est fixé par décret et appliqué automatiquement par l'administration.",
  },
];

export default function GuideDegrevementTaxeFonciere() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Dégrèvement Taxe Foncière 2026 : Conditions, Procédure et Délais"
        description="Dégrèvement de taxe foncière : différence avec l'exonération, dégrèvements de plein droit (vacance, plafonnement, perte de récolte), procédure et délais légaux."
      />
      <SchemaOrg
        type="Article"
        data={{
          headline: "Dégrèvement de Taxe Foncière 2026 : Conditions, Procédure et Délais",
          datePublished: "2026-06-19",
          dateModified: "2026-06-19",
          url: `${DOMAIN}/guide/degrevement-taxe-fonciere`,
          author: { "@type": "Organization", name: "MaTaxeFoncière.fr" },
        }}
      />
      <SchemaOrg
        type="BreadcrumbList"
        data={{
          items: [
            { name: "Accueil", url: DOMAIN },
            { name: "Guides", url: `${DOMAIN}/guides` },
            { name: "Dégrèvement Taxe Foncière", url: `${DOMAIN}/guide/degrevement-taxe-fonciere` },
          ],
        }}
      />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <SchemaOrg
        type="HowTo"
        data={{
          name: "Demander un dégrèvement de taxe foncière",
          description:
            "Procédure officielle pour obtenir un dégrèvement de taxe foncière auprès du Service des Impôts des Particuliers.",
          step: [
            { "@type": "HowToStep", name: "Identifier le motif", text: "Vacance, plafonnement à 50% des revenus, perte de récolte ou erreur de calcul." },
            { "@type": "HowToStep", name: "Rassembler les justificatifs", text: "Avis de taxe foncière, preuves de vacance ou de revenus, formulaires DGFiP." },
            { "@type": "HowToStep", name: "Rédiger une réclamation motivée", text: "Citer l'article du CGI applicable et joindre les pièces justificatives." },
            { "@type": "HowToStep", name: "Déposer au SIP", text: "Par espace personnel impots.gouv.fr ou par courrier recommandé au Service des Impôts des Particuliers du lieu du bien." },
            { "@type": "HowToStep", name: "Suivre l'instruction", text: "L'administration dispose de 6 mois pour répondre (Art. L.198 A LPF)." },
          ],
        }}
      />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[{ label: "Guides" }, { label: "Dégrèvement Taxe Foncière" }]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Dégrèvement de Taxe Foncière : Conditions, Procédure et Délais
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Le <strong>dégrèvement de taxe foncière</strong> est une réduction ou un remboursement accordé après l'émission de l'avis d'imposition. Il s'agit d'un mécanisme distinct de l'exonération (qui supprime l'impôt en amont) et de la simple contestation (qui désigne la démarche). Ce guide détaille les cas, la procédure et les délais.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Scale className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Vérifier votre éligibilité au dégrèvement</p>
                  <p className="text-muted-foreground text-sm mb-3">
                    Notre simulateur identifie en 5 minutes les dégrèvements applicables à votre situation et génère la demande adressée au SIP.
                  </p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Vérifier mon éligibilité <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Dégrèvement, exonération, contestation : trois notions distinctes
            </h2>
            <p className="text-muted-foreground mb-4">
              Ces trois termes sont fréquemment confondus alors qu'ils renvoient à des mécanismes juridiques différents prévus par le Code Général des Impôts (CGI) et le Livre des Procédures Fiscales (LPF).
            </p>
            <div className="overflow-x-auto mb-6">
              <table className="w-full text-sm border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-3 text-left">Notion</th>
                    <th className="border border-border p-3 text-left">Moment</th>
                    <th className="border border-border p-3 text-left">Effet</th>
                    <th className="border border-border p-3 text-left">Base légale</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  <tr>
                    <td className="border border-border p-3 font-semibold">Exonération</td>
                    <td className="border border-border p-3">Avant émission de l'avis</td>
                    <td className="border border-border p-3">Suppression de l'impôt</td>
                    <td className="border border-border p-3">Art. 1382 à 1391 E CGI</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-3 font-semibold">Dégrèvement</td>
                    <td className="border border-border p-3">Après émission de l'avis</td>
                    <td className="border border-border p-3">Réduction ou remboursement</td>
                    <td className="border border-border p-3">Art. L.190 LPF, Art. 1389/1391 B ter CGI</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-3 font-semibold">Contestation</td>
                    <td className="border border-border p-3">Après émission de l'avis</td>
                    <td className="border border-border p-3">Démarche → dégrèvement si acceptée</td>
                    <td className="border border-border p-3">Art. R.196-2 LPF</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground italic mb-6">
              En résumé : la contestation est le moyen, le dégrèvement est le résultat, l'exonération est un statut.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les dégrèvements de plein droit
            </h2>
            <p className="text-muted-foreground mb-6">
              Certains dégrèvements sont prévus par la loi pour des situations objectives. Ils ne sont pas automatiques : le contribuable doit en faire la demande au SIP en justifiant des conditions.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Vacance d'un logement locatif (Art. 1389 CGI)
            </h3>
            <p className="text-muted-foreground mb-4">
              Le propriétaire d'un logement destiné à la location peut demander un dégrèvement de taxe foncière lorsque l'immeuble est resté inoccupé pendant une période continue d'au moins <strong>3 mois</strong>, pour des raisons indépendantes de sa volonté.
            </p>
            <div className="space-y-2 mb-6">
              {[
                "Le logement doit être destiné à la location (preuves : mandat d'agence, annonces, prix de marché)",
                "La vacance doit être indépendante de la volonté du propriétaire",
                "Durée continue d'au moins 3 mois",
                "Demande adressée au SIP avant le 31 décembre de l'année suivante",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Plafonnement à 50 % des revenus (Art. 1391 B ter CGI)
            </h3>
            <p className="text-muted-foreground mb-4">
              Pour la résidence principale, la taxe foncière ne peut pas dépasser <strong>50 % des revenus du foyer fiscal</strong>. Si elle excède ce plafond, la part dépassant 50 % du revenu fiscal de référence est dégrevée. Conditions principales : RFR sous plafond, non-assujettissement à l'IFI, dépôt du formulaire <em>2041-DPTF-SD</em>.
            </p>
            <p className="text-muted-foreground mb-6">
              Le dégrèvement n'est <strong>jamais automatique</strong> : il faut le demander chaque année. Détails dans le <Link to="/guide/taxe-fonciere-seniors-exoneration" className="text-primary underline">guide dédié aux seniors</Link>.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Perte de récolte ou de bétail (Art. 1398 CGI)
            </h3>
            <p className="text-muted-foreground mb-4">
              Les exploitants agricoles peuvent obtenir un dégrèvement de taxe foncière sur les propriétés non bâties (TFPNB) en cas de perte importante due à un événement extraordinaire : grêle, gel, inondation, épidémie. La demande est à déposer dans les <strong>15 jours suivant le sinistre</strong>.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Dégrèvement de 100 € pour les 65–75 ans (Art. 1391 B CGI)
            </h3>
            <p className="text-muted-foreground mb-6">
              Seul dégrèvement véritablement <strong>automatique</strong>, accordé sur la résidence principale aux propriétaires âgés de plus de 65 ans et de moins de 75 ans au 1er janvier, sous condition de revenu fiscal de référence. Vérifiez la ligne "Dégrèvement art. 1391 B" sur votre avis.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Le dégrèvement consécutif à une réclamation contentieuse
            </h2>
            <p className="text-muted-foreground mb-4">
              C'est la catégorie la plus courante. Lorsqu'un contribuable détecte une <strong>erreur de calcul</strong> (surface pondérée surévaluée, catégorie cadastrale inadaptée, éléments de confort fictifs, coefficients de situation erronés), il dépose une réclamation contentieuse motivée. Si l'administration la valide, elle prononce un dégrèvement et procède au remboursement du trop-perçu.
            </p>
            <div className="bg-success/5 border border-success/20 rounded-xl p-6 mb-6">
              <div className="flex items-start gap-3">
                <Home className="w-6 h-6 text-success mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-2">Effet rétroactif</p>
                  <p className="text-muted-foreground text-sm">
                    Lorsque l'erreur existe depuis plusieurs années, le dégrèvement peut être rétroactif sur toutes les années dont le délai de réclamation n'est pas expiré. Cela peut représenter plusieurs années de remboursement, plus la correction permanente pour l'avenir.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Procédure : comment demander un dégrèvement ?
            </h2>
            <ol className="space-y-3 mb-6 text-muted-foreground list-decimal list-inside">
              <li><strong>Identifier le motif</strong> : vacance, plafonnement, erreur de calcul, perte de récolte.</li>
              <li><strong>Rassembler les justificatifs</strong> : avis de taxe foncière, preuves spécifiques au motif (annonces de location, avis d'imposition pour les revenus, factures de travaux, etc.).</li>
              <li><strong>Rédiger une réclamation motivée</strong> citant l'article du CGI invoqué.</li>
              <li><strong>Déposer la demande</strong> via votre espace personnel sur impots.gouv.fr ou par courrier recommandé au Service des Impôts des Particuliers (SIP) du lieu du bien.</li>
              <li><strong>Conserver l'accusé de réception</strong> : il fait courir le délai de 6 mois d'instruction.</li>
            </ol>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Délais légaux à connaître
            </h2>
            <div className="space-y-3 mb-6">
              {[
                { icon: Calendar, title: "Délai de réclamation", desc: "31 décembre de l'année suivant la mise en recouvrement (Art. R.196-2 LPF). Pour la taxe foncière 2026 : jusqu'au 31/12/2027." },
                { icon: Clock, title: "Délai d'instruction", desc: "6 mois maximum à compter du dépôt (Art. L.198 A LPF). Le silence vaut rejet implicite." },
                { icon: Scale, title: "Recours juridictionnel", desc: "2 mois pour saisir le tribunal administratif à compter de la notification du rejet (Art. L.199 LPF)." },
              ].map((item, i) => (
                <div key={i} className="flex gap-3 items-start bg-card border border-border rounded-lg p-4">
                  <item.icon className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground text-sm">{item.title}</p>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Erreurs à éviter
            </h2>
            <div className="bg-warning/5 border border-warning/30 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-warning mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-2">Pièges fréquents</p>
                  <ul className="space-y-1 text-muted-foreground text-sm">
                    <li>• Confondre dégrèvement et report de paiement (demande gracieuse vs contentieuse)</li>
                    <li>• Oublier de joindre les justificatifs : la demande est rejetée pour vice de forme</li>
                    <li>• Adresser la demande au mauvais SIP (toujours celui du lieu du bien, pas du domicile)</li>
                    <li>• Croire que l'administration corrige seule : sauf cas rarissimes, il faut toujours déposer une demande</li>
                    <li>• Laisser passer le 31 décembre N+1 : la forclusion est opposable</li>
                  </ul>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Questions fréquentes
            </h2>
            <div className="space-y-4 mb-8">
              {faqItems.map((item) => (
                <details key={item.question} className="bg-card border border-border rounded-lg p-4 group">
                  <summary className="font-semibold text-foreground cursor-pointer list-none flex items-start justify-between gap-3">
                    <span>{item.question}</span>
                    <span className="text-primary text-xl flex-shrink-0 group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="mt-3 text-muted-foreground leading-relaxed">{item.answer}</p>
                </details>
              ))}
            </div>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">Évaluer votre potentiel de dégrèvement</h3>
              <p className="text-muted-foreground mb-4">
                Notre simulateur identifie les motifs applicables à votre situation et génère la réclamation à transmettre au SIP. Gratuit, sans engagement.
              </p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Lancer ma vérification <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">Articles connexes</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Réévaluation Taxe Foncière 2025-2026", href: "/guide/revalorisation-taxe-fonciere" },
                { title: "Toutes les Exonérations de Taxe Foncière", href: "/guide/exoneration-taxe-fonciere" },
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Délais de Contestation : Ce Que Dit la Loi", href: "/guide/delais-contestation-taxe-fonciere" },
                { title: "Valeur Locative Cadastrale : Tout Comprendre", href: "/guide/valeur-locative-cadastrale" },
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
