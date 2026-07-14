import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, AlertTriangle, CheckCircle2, Mail, CreditCard, Scale } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

// Date limite de réclamation pour la taxe foncière 2025 (Art. R*. 196-2 LPF).
// À mettre à jour chaque année avec le millésime courant (page saisonnière).
const DEADLINE_RECLAMATION = new Date("2026-12-31T23:59:59+01:00");

const faqItems = [
  {
    question: "Quand vais-je recevoir mon avis de taxe foncière 2026 ?",
    answer: "Selon le calendrier habituel de la DGFiP, les avis sont mis en ligne sur impots.gouv.fr entre fin août et début septembre pour les contribuables non mensualisés, et fin septembre pour les contribuables mensualisés. Les avis papier arrivent par courrier quelques semaines plus tard. Les dates exactes sont publiées chaque été par l'administration fiscale."
  },
  {
    question: "Quelle est la date limite de paiement de la taxe foncière 2026 ?",
    answer: "Les années récentes, la date limite était fixée à mi-octobre (15 octobre) pour les paiements non dématérialisés, et 5 jours de plus (20 octobre) pour le paiement en ligne ou via l'application, avec un prélèvement effectif fin octobre. Vérifiez la date exacte imprimée sur votre avis : elle fait foi. Un retard entraîne une majoration de 10% (Art. 1730 CGI)."
  },
  {
    question: "Jusqu'à quand puis-je contester ma taxe foncière ?",
    answer: "Vous pouvez déposer une réclamation jusqu'au 31 décembre de l'année suivant celle de la mise en recouvrement (Art. R*. 196-2 LPF). Concrètement : jusqu'au 31 décembre 2026 pour la taxe foncière 2025, et jusqu'au 31 décembre 2027 pour la taxe foncière 2026. Contester ne dispense pas de payer dans les délais — le dégrèvement intervient après instruction, avec remboursement du trop-perçu."
  },
  {
    question: "Dois-je payer ma taxe foncière même si je la conteste ?",
    answer: "Oui. La réclamation n'est pas suspensive : vous devez régler l'imposition avant la date limite de paiement, sauf à demander expressément un sursis de paiement (Art. L.277 LPF), qui peut nécessiter des garanties. En cas de dégrèvement obtenu, l'administration rembourse le trop-perçu, le cas échéant avec intérêts moratoires."
  }
];

const useCountdown = (target: Date) => {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const compute = () => {
      const diff = target.getTime() - Date.now();
      setDays(diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0);
    };
    compute();
    const id = setInterval(compute, 60 * 60 * 1000);
    return () => clearInterval(id);
  }, [target]);
  return days;
};

export default function GuideDatesLimitesTaxeFonciere() {
  const joursRestants = useCountdown(DEADLINE_RECLAMATION);

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Dates Limites Taxe Foncière 2026 : Calendrier Complet"
        description="Calendrier taxe foncière 2026 : réception de l'avis, date limite de paiement, majoration de retard et date limite de contestation (31 décembre). Toutes les échéances à ne pas manquer."
      />
      <SchemaOrg type="Article" data={{
        headline: "Dates Limites Taxe Foncière 2026 : Calendrier Complet",
        datePublished: "2026-07-06",
        dateModified: "2026-07-06",
        url: `${DOMAIN}/guide/dates-limites-taxe-fonciere`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Dates limites 2026", url: `${DOMAIN}/guide/dates-limites-taxe-fonciere` }
        ]
      }} />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides", href: "/guides" },
            { label: "Dates limites 2026" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Dates Limites Taxe Foncière 2026 : le Calendrier Complet
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Réception de l'avis, paiement, contestation : la taxe foncière obéit à un calendrier précis, et
              chaque échéance manquée a un coût — <strong>10% de majoration</strong> pour un paiement en retard,
              <strong> perte définitive du droit de réclamation</strong> pour une contestation hors délai.
              Voici toutes les dates à connaître pour 2026.
            </p>

            {joursRestants !== null && joursRestants > 0 && (
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8 text-center not-prose">
                <p className="text-sm text-muted-foreground mb-1">Contestation de la taxe foncière 2025 — il reste</p>
                <p className="text-4xl font-bold text-primary">{joursRestants} jours</p>
                <p className="text-sm text-muted-foreground mt-1">avant la date limite du 31 décembre 2026 (Art. R*. 196-2 LPF)</p>
              </div>
            )}

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Le calendrier 2026 en un coup d'œil
            </h2>
            <div className="overflow-x-auto mb-4">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-muted">
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Période</th>
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Échéance</th>
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Qui est concerné</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border px-4 py-2 font-medium text-foreground">Fin août — début septembre</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Mise en ligne des avis sur impots.gouv.fr</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Contribuables non mensualisés</td>
                  </tr>
                  <tr className="bg-muted/30">
                    <td className="border border-border px-4 py-2 font-medium text-foreground">Fin septembre</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Mise en ligne des avis</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Contribuables mensualisés</td>
                  </tr>
                  <tr>
                    <td className="border border-border px-4 py-2 font-medium text-foreground">Mi-octobre</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Date limite de paiement (moyens non dématérialisés — 15 octobre les années récentes)</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Paiement par chèque, TIP, espèces</td>
                  </tr>
                  <tr className="bg-muted/30">
                    <td className="border border-border px-4 py-2 font-medium text-foreground">Mi-octobre + 5 jours</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Date limite de paiement en ligne (20 octobre les années récentes, prélèvement fin octobre)</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Paiement sur impots.gouv.fr ou l'application</td>
                  </tr>
                  <tr>
                    <td className="border border-border px-4 py-2 font-medium text-foreground">31 décembre 2026</td>
                    <td className="border border-border px-4 py-2 text-foreground font-semibold">Date limite de réclamation pour la taxe foncière 2025</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Tout propriétaire contestant son avis 2025</td>
                  </tr>
                  <tr className="bg-muted/30">
                    <td className="border border-border px-4 py-2 font-medium text-foreground">31 décembre 2027</td>
                    <td className="border border-border px-4 py-2 text-foreground font-semibold">Date limite de réclamation pour la taxe foncière 2026</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Tout propriétaire contestant son avis 2026</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mb-8">
              Les dates de mise en ligne et de paiement sont publiées chaque année par la DGFiP à la fin de l'été —
              la date imprimée sur votre avis fait foi. Les dates limites de réclamation résultent de l'Art. R*. 196-2 du LPF.
            </p>

            <div className="grid md:grid-cols-3 gap-4 mb-10 not-prose">
              {[
                { icon: Mail, title: "Sept. 2026", desc: "Réception de l'avis — le bon moment pour le vérifier" },
                { icon: CreditCard, title: "Mi-octobre", desc: "Paiement — 10% de majoration en cas de retard (Art. 1730 CGI)" },
                { icon: Scale, title: "31 déc. 2026", desc: "Dernier jour pour contester l'avis 2025" },
              ].map((item, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-4 text-center">
                  <item.icon className="w-8 h-8 text-primary mx-auto mb-2" aria-hidden="true" />
                  <p className="text-xl font-bold text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Septembre : vérifiez votre avis dès sa réception
            </h2>
            <p className="text-muted-foreground mb-4">
              La fenêtre entre la réception de l'avis (septembre) et la date limite de paiement (mi-octobre) est le
              moment idéal pour le vérifier : vous avez le document sous les yeux, et en cas d'erreur détectée, la
              réclamation peut être préparée sans précipitation — le délai court jusqu'au 31 décembre de l'année suivante.
            </p>
            <p className="text-muted-foreground mb-6">
              Les points à contrôler en priorité : la <Link to="/guide/surface-ponderee" className="text-primary hover:underline">surface pondérée</Link>,
              la catégorie cadastrale, les éléments de confort retenus et les taux appliqués. Notre guide
              «&nbsp;<Link to="/guide/comment-lire-avis-taxe-fonciere" className="text-primary hover:underline">Comment lire son avis</Link>&nbsp;»
              décrypte chaque ligne du document.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Octobre : payer dans les délais, même en cas de contestation
            </h2>
            <p className="text-muted-foreground mb-4">
              La date limite de paiement figure sur votre avis. Les années récentes, elle était fixée au
              15 octobre pour les paiements non dématérialisés et au 20 octobre pour le paiement en ligne.
              Au-delà de 300 €, le paiement dématérialisé (en ligne, prélèvement à l'échéance ou mensualisation)
              est obligatoire (Art. 1681 sexies CGI).
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6 not-prose">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Contester ne dispense pas de payer</p>
                  <p className="text-muted-foreground text-sm">
                    La réclamation n'est pas suspensive : payez dans les délais pour éviter la majoration de 10%.
                    Si votre contestation aboutit, le trop-perçu vous est remboursé.
                  </p>
                </div>
              </div>
            </div>
            <p className="text-muted-foreground mb-6">
              Pour lisser la charge, l'adhésion à la mensualisation avant le 30 juin prend effet la même année ;
              après cette date, elle s'applique à compter du 1er janvier suivant.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              31 décembre : la date qui éteint vos droits
            </h2>
            <p className="text-muted-foreground mb-4">
              La date la plus importante de ce calendrier n'est pas celle du paiement : c'est celle de la
              <strong> forclusion du droit de réclamation</strong>. Chaque 31 décembre, une année d'imposition
              devient définitivement incontestable. Une erreur cadastrale présente depuis des années ne peut être
              corrigée que pour les années dont le délai est encore ouvert.
            </p>
            <p className="text-muted-foreground mb-6">
              En 2026, vous pouvez encore contester les avis <strong>2025</strong> (jusqu'au 31/12/2026)
              et <strong>2026</strong> (jusqu'au 31/12/2027). Notre guide dédié détaille les
              <Link to="/guide/delais-contestation-taxe-fonciere" className="text-primary hover:underline"> délais de contestation</Link> et
              les recours en cas de rejet.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Cas particuliers : les échéances déclaratives
            </h2>
            <ul className="space-y-3 mb-8">
              {[
                "Construction neuve, addition de construction ou changement d'affectation : déclaration au service des impôts dans les 90 jours de l'achèvement (Art. 1406 CGI) — condition de l'exonération temporaire de 2 ans des constructions nouvelles",
                "Exonération rénovation énergétique (Art. 1383-0 B CGI) : demande à déposer avant le 1er janvier de la première année d'application, avec les justificatifs de dépenses",
                "Vente du bien en cours d'année : la taxe reste due par le propriétaire au 1er janvier — la répartition prorata temporis avec l'acheteur relève de l'acte de vente, pas de l'administration",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8 not-prose">
              <h3 className="text-2xl font-bold text-foreground mb-3">Votre avis arrive en septembre — soyez prêt</h3>
              <p className="text-muted-foreground mb-4">
                Vérifiez dès maintenant si votre base cadastrale est surévaluée : l'analyse est gratuite et
                la réclamation peut couvrir l'avis 2025 comme l'avis 2026.
              </p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier gratuitement <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Questions fréquentes sur les dates limites
            </h2>
            <div className="space-y-6 mb-8">
              {faqItems.map((faq, i) => (
                <div key={i} className="border border-border rounded-lg p-5">
                  <h3 className="font-semibold text-foreground mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground text-sm">{faq.answer}</p>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Articles connexes
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Délais pour Contester sa Taxe Foncière", href: "/guide/delais-contestation-taxe-fonciere" },
                { title: "Comment Lire son Avis de Taxe Foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
                { title: "Taxe Foncière 2026 : Hausse et Calcul", href: "/guide/taxe-fonciere-2026" },
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
              ].map((link) => (
                <Link key={link.href} to={link.href} className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors">
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" aria-hidden="true" />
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
