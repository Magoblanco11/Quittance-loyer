import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, CheckCircle2, AlertCircle } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

interface Cas {
  cas: string;
  duree: string;
  beneficiaire: string;
  base: string;
  lienGuide?: { label: string; href: string };
}

const cas: Cas[] = [
  {
    cas: "Construction neuve",
    duree: "2 ans",
    beneficiaire: "Tout propriétaire ayant déclaré l'achèvement dans les 90 jours",
    base: "Art. 1383 CGI",
  },
  {
    cas: "Rénovation énergétique",
    duree: "3 ans (50 % ou 100 %)",
    beneficiaire: "Logement antérieur à 1989, travaux d'économie d'énergie, commune ayant délibéré",
    base: "Art. 1383-0 B CGI",
    lienGuide: { label: "Guide dédié", href: "/guide/exoneration-renovation-energetique" },
  },
  {
    cas: "Logements BBC (haute performance)",
    duree: "5 ans (50 % à 100 %)",
    beneficiaire: "Logements neufs label BBC achevés depuis 2009, sur délibération communale",
    base: "Art. 1383-0 B bis CGI",
  },
  {
    cas: "Personnes âgées de + de 75 ans",
    duree: "Permanente",
    beneficiaire: "Résidence principale, sous plafond de RFR",
    base: "Art. 1391 CGI",
    lienGuide: { label: "Guide seniors", href: "/guide/taxe-fonciere-seniors-exoneration" },
  },
  {
    cas: "Bénéficiaires ASPA / ASI",
    duree: "Permanente",
    beneficiaire: "Résidence principale, sans condition d'âge ni de revenus",
    base: "Art. 1390 CGI",
    lienGuide: { label: "Guide seniors", href: "/guide/taxe-fonciere-seniors-exoneration" },
  },
  {
    cas: "Bénéficiaires AAH",
    duree: "Permanente",
    beneficiaire: "Résidence principale, sous plafond de RFR (Art. 1417-I CGI)",
    base: "Art. 1390 CGI",
  },
  {
    cas: "Logements sociaux",
    duree: "15 à 25 ans",
    beneficiaire: "Logements financés par PLS, PLUS ou PLAI",
    base: "Art. 1384 A CGI",
  },
  {
    cas: "Bâtiments ruraux affectés à l'agriculture",
    duree: "Permanente",
    beneficiaire: "Granges, écuries, hangars affectés exclusivement à l'usage agricole",
    base: "Art. 1382 6° CGI",
  },
];

const faqItems = [
  {
    question: "À quel âge ne paye-t-on plus la taxe foncière ?",
    answer:
      "À partir de 75 ans révolus au 1er janvier de l'année d'imposition, sous condition que le revenu fiscal de référence ne dépasse pas les plafonds de l'article 1417-I du CGI. L'exonération porte sur la résidence principale (Art. 1391 CGI). Entre 65 et 75 ans, un dégrèvement automatique de 100 € est accordé sous les mêmes plafonds (Art. 1391 B CGI).",
  },
  {
    question: "Quel revenu pour être exonéré de taxe foncière ?",
    answer:
      "Pour les revenus 2025 imposés en 2026, le plafond du RFR est d'environ 12 704 € pour 1 part, +3 393 € par demi-part supplémentaire (métropole). Plafonds majorés en DOM. Ces seuils sont indexés chaque année. Détails sur impots.gouv.fr ou dans notre guide seniors.",
  },
  {
    question: "Comment demander une exonération de taxe foncière ?",
    answer:
      "La démarche dépend du motif. Pour une construction neuve : formulaire H1 (maison) ou H2 (appartement) dans les 90 jours suivant l'achèvement. Pour la rénovation énergétique : déclaration au centre des impôts avant le 1er janvier de la première année d'exonération avec factures. Pour les exonérations personnelles (âge, ASPA, AAH) : généralement automatiques sur la base de la déclaration de revenus ; sinon, réclamation au SIP.",
  },
  {
    question: "L'exonération est-elle automatique ?",
    answer:
      "Pour les bénéficiaires de l'ASPA ou ASI : oui, exonération de plein droit sans démarche. Pour les +75 ans et titulaires d'AAH : automatique si l'administration dispose des informations de RFR. Pour les constructions neuves et rénovations énergétiques : il faut une déclaration active de votre part dans les délais légaux.",
  },
  {
    question: "Peut-on cumuler plusieurs exonérations ?",
    answer:
      "Oui dans certains cas (par exemple exonération seniors + exonération rénovation énergétique sur le même bien). Mais une même base ne peut pas être exonérée deux fois pour le même motif. Pour les logements neufs, l'exonération 2 ans (Art. 1383) et l'exonération BBC (Art. 1383-0 B bis) ne se cumulent pas.",
  },
  {
    question: "Que faire si l'exonération n'apparaît pas sur l'avis ?",
    answer:
      "Déposez une réclamation au Service des Impôts des Particuliers (SIP) du lieu du bien avant le 31 décembre de l'année suivant la mise en recouvrement (Art. R.196-2 LPF). Joignez tous les justificatifs : avis d'imposition pour le RFR, notification ASPA/AAH, certificat d'achèvement ou factures de travaux selon le cas.",
  },
  {
    question: "L'exonération s'applique-t-elle aussi à la TEOM ?",
    answer:
      "Non. La Taxe d'Enlèvement des Ordures Ménagères (TEOM) reste due même en cas d'exonération de taxe foncière, sauf délibération expresse de la collectivité. La TEOM peut toutefois être contestée séparément si le service n'est pas rendu (Art. 1521 CGI).",
  },
  {
    question: "Les locataires bénéficient-ils d'exonérations ?",
    answer:
      "La taxe foncière est due par le propriétaire (Art. 1415 CGI), pas par le locataire. Les exonérations bénéficient donc au propriétaire. Cependant, certaines collectivités appliquent des dispositifs spécifiques aux locataires modestes pour la TEOM récupérable.",
  },
  {
    question: "Une exonération peut-elle être rétroactive ?",
    answer:
      "Oui, dans la limite du délai de réclamation (31 décembre N+1). Si vous découvrez que vous étiez éligible depuis plusieurs années, vous pouvez demander la régularisation pour toutes les années non prescrites. L'administration procède alors au remboursement par virement.",
  },
  {
    question: "Quelle différence entre exonération et dégrèvement ?",
    answer:
      "L'exonération supprime l'impôt à la source en raison d'un statut (âge, allocation, type de logement). Le dégrèvement est une réduction ou un remboursement accordé après l'émission de l'avis, soit de plein droit (vacance, plafonnement 50% revenus), soit suite à réclamation acceptée. Voir notre guide dédié au dégrèvement.",
  },
];

export default function GuideExonerationTaxeFonciere() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Exonération de Taxe Foncière 2026 : 8 Cas et Conditions"
        description="Tous les cas d'exonération de taxe foncière en 2026 : construction neuve, rénovation énergétique, seniors, ASPA, AAH, logements sociaux. Tableau, démarches et délais."
      />
      <SchemaOrg
        type="Article"
        data={{
          headline: "Exonération de Taxe Foncière 2026 : 8 Cas et Conditions",
          datePublished: "2026-03-08",
          dateModified: "2026-06-19",
          url: `${DOMAIN}/guide/exoneration-taxe-fonciere`,
          author: { "@type": "Organization", name: "MaTaxeFoncière.fr" },
        }}
      />
      <SchemaOrg
        type="BreadcrumbList"
        data={{
          items: [
            { name: "Accueil", url: DOMAIN },
            { name: "Guides", url: `${DOMAIN}/guides` },
            { name: "Exonérations Taxe Foncière", url: `${DOMAIN}/guide/exoneration-taxe-fonciere` },
          ],
        }}
      />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[{ label: "Guides" }, { label: "Exonérations de Taxe Foncière" }]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Exonération de Taxe Foncière : les 8 Cas en 2026
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La loi française prévoit huit grandes catégories d'<strong>exonération de taxe foncière</strong> : selon le type de logement, les travaux effectués ou la situation personnelle du propriétaire. Ce guide est un hub : il résume chaque cas et renvoie aux guides dédiés pour les démarches détaillées.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Vérification gratuite d'éligibilité</p>
                  <p className="text-muted-foreground text-sm mb-3">
                    Notre simulateur croise votre situation avec les 8 dispositifs d'exonération et identifie ceux applicables.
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
              Tableau récapitulatif des 8 cas d'exonération
            </h2>
            <div className="overflow-x-auto mb-8">
              <table className="w-full text-sm border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-3 text-left">Cas</th>
                    <th className="border border-border p-3 text-left">Durée</th>
                    <th className="border border-border p-3 text-left">Bénéficiaire</th>
                    <th className="border border-border p-3 text-left">Base légale</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  {cas.map((c) => (
                    <tr key={c.cas}>
                      <td className="border border-border p-3 font-semibold">
                        {c.cas}
                        {c.lienGuide && (
                          <>
                            <br />
                            <Link to={c.lienGuide.href} className="text-primary text-xs underline">
                              {c.lienGuide.label} →
                            </Link>
                          </>
                        )}
                      </td>
                      <td className="border border-border p-3">{c.duree}</td>
                      <td className="border border-border p-3">{c.beneficiaire}</td>
                      <td className="border border-border p-3 text-xs">{c.base}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Détail des cas et liens vers guides dédiés
            </h2>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              1. Construction neuve (2 ans)
            </h3>
            <p className="text-muted-foreground mb-6">
              Toute construction neuve, reconstruction ou addition de construction bénéficie d'une exonération pendant les 2 années suivant l'achèvement, à condition d'avoir déposé la déclaration H1 (maison) ou H2 (appartement) <strong>dans les 90 jours</strong>. Attention : la commune peut supprimer la part communale par délibération. L'exonération s'étend aux extensions et surélévations.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              2. Rénovation énergétique (3 ans)
            </h3>
            <p className="text-muted-foreground mb-3">
              Pour les logements achevés <strong>avant 1989</strong>, l'article 1383-0 B CGI permet une exonération de 50 % à 100 % pendant 3 ans après travaux d'économie d'énergie, sous délibération communale et dépenses minimales (10 000 € sur 1 an ou 15 000 € sur 3 ans).
            </p>
            <Link to="/guide/exoneration-renovation-energetique">
              <Button variant="outline" size="sm" className="gap-1 mb-6">
                Guide complet rénovation énergétique <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              3. Logements BBC à haute performance énergétique (5 ans)
            </h3>
            <p className="text-muted-foreground mb-6">
              Les logements neufs labellisés BBC achevés depuis le 1er janvier 2009 peuvent bénéficier d'une exonération de 50 % à 100 % pendant 5 ans, à condition que la commune ait délibéré en ce sens (Art. 1383-0 B bis CGI). Ce dispositif ne se cumule pas avec l'exonération 2 ans de l'Art. 1383.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              4. Personnes âgées de plus de 75 ans
            </h3>
            <p className="text-muted-foreground mb-3">
              Exonération totale de la résidence principale pour les contribuables ayant atteint 75 ans au 1er janvier, sous plafond de revenu fiscal de référence. Entre 65 et 75 ans : dégrèvement automatique de 100 €.
            </p>
            <Link to="/guide/taxe-fonciere-seniors-exoneration">
              <Button variant="outline" size="sm" className="gap-1 mb-6">
                Guide complet seniors (plafonds, démarches) <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              5. Bénéficiaires de l'ASPA ou de l'ASI
            </h3>
            <p className="text-muted-foreground mb-6">
              Exonération de plein droit, <strong>sans condition d'âge ni de revenus</strong>, pour les titulaires de l'Allocation de Solidarité aux Personnes Âgées ou de l'Allocation Supplémentaire d'Invalidité (Art. 1390 CGI). Aucune démarche : l'exonération est appliquée automatiquement dès que l'administration est informée.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              6. Titulaires de l'AAH
            </h3>
            <p className="text-muted-foreground mb-6">
              Les bénéficiaires de l'Allocation aux Adultes Handicapés peuvent être exonérés sous les mêmes plafonds de revenu fiscal de référence que les +75 ans. Joindre la notification AAH en cas de réclamation.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              7. Logements sociaux (15 à 25 ans)
            </h3>
            <p className="text-muted-foreground mb-6">
              Les logements locatifs sociaux financés par les prêts aidés (PLS, PLUS, PLAI) bénéficient d'une exonération longue durée (Art. 1384 A CGI). Exonération automatique appliquée au bailleur social.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              8. Bâtiments ruraux à usage agricole
            </h3>
            <p className="text-muted-foreground mb-6">
              Les granges, écuries, hangars et autres bâtiments affectés <strong>exclusivement et de façon permanente</strong> à un usage agricole sont exonérés (Art. 1382 6° CGI). Si une partie est convertie à un usage non agricole, l'exonération est perdue sur cette portion.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Arbre de décision : suis-je éligible ?
            </h2>
            <div className="bg-card border border-border rounded-lg p-6 mb-6">
              <ol className="space-y-3 text-muted-foreground">
                <li><strong>1.</strong> Êtes-vous propriétaire au 1er janvier de l'année d'imposition ? Si non, vous ne payez pas la taxe foncière.</li>
                <li><strong>2.</strong> Avez-vous 75 ans révolus ou êtes-vous bénéficiaire ASPA/ASI/AAH ? Si oui, voir le <Link to="/guide/taxe-fonciere-seniors-exoneration" className="text-primary underline">guide seniors</Link>.</li>
                <li><strong>3.</strong> Votre logement est-il neuf, BBC, ou récemment construit ? Si oui, vérifiez la déclaration H1/H2 et la délibération de votre commune.</li>
                <li><strong>4.</strong> Avez-vous fait des travaux de rénovation énergétique ? Si oui, voir le <Link to="/guide/exoneration-renovation-energetique" className="text-primary underline">guide rénovation</Link>.</li>
                <li><strong>5.</strong> Aucune exonération applicable ? Vérifiez le <Link to="/guide/degrevement-taxe-fonciere" className="text-primary underline">dégrèvement</Link> (vacance, plafonnement à 50 % des revenus) ou la <Link to="/guide/contester-taxe-fonciere" className="text-primary underline">contestation</Link> d'une erreur de calcul.</li>
              </ol>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Démarches communes
            </h2>
            <ol className="space-y-3 mb-6 text-muted-foreground list-decimal list-inside">
              <li><strong>Vérifiez votre avis</strong> : la ligne "Exonération" ou "Dégrèvement" doit apparaître si vous êtes éligible.</li>
              <li><strong>Si manquante</strong>, déposez une réclamation au SIP du lieu du bien avant le <strong>31 décembre de l'année suivant la mise en recouvrement</strong> (Art. R.196-2 LPF).</li>
              <li><strong>Joignez les justificatifs</strong> : avis d'imposition (RFR), notification d'allocation, certificat d'achèvement ou factures selon le cas.</li>
              <li><strong>Conservez l'accusé de réception</strong> et patientez jusqu'à 6 mois pour la réponse (Art. L.198 A LPF).</li>
            </ol>

            <div className="bg-warning/5 border border-warning/30 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-warning mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-2">Attention : exonération ≠ TEOM</p>
                  <p className="text-muted-foreground text-sm">
                    La Taxe d'Enlèvement des Ordures Ménagères reste due même en cas d'exonération de taxe foncière. Elle peut toutefois être contestée séparément : voir notre <Link to="/guide/teom-contestation" className="text-primary underline">guide TEOM</Link>.
                  </p>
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
              <h3 className="text-2xl font-bold text-foreground mb-3">Êtes-vous éligible à une exonération ?</h3>
              <p className="text-muted-foreground mb-4">Vérification gratuite en 5 minutes. Si non, nous identifions d'autres leviers (dégrèvement, correction d'erreur).</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier mon éligibilité <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">Articles connexes</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Guide Seniors : Exonération à 75 ans, ASPA, AAH", href: "/guide/taxe-fonciere-seniors-exoneration" },
                { title: "Guide Rénovation Énergétique (Art. 1383-0 B CGI)", href: "/guide/exoneration-renovation-energetique" },
                { title: "Dégrèvement de Taxe Foncière", href: "/guide/degrevement-taxe-fonciere" },
                { title: "Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Comment Lire son Avis de Taxe Foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
                { title: "Valeur Locative Cadastrale", href: "/guide/valeur-locative-cadastrale" },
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
