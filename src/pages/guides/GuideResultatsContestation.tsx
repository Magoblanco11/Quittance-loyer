import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, CheckCircle2, Clock, AlertTriangle, Scale, Calculator } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "Comment suis-je informé de la décision de l'administration sur ma réclamation ?",
    answer: "L'administration vous notifie sa décision par courrier recommandé avec accusé de réception, ou par voie dématérialisée si vous avez souscrit à ce mode de communication. La notification précise la décision (acceptation totale, partielle, rejet), la motivation et, en cas d'acceptation, le montant du dégrèvement accordé. Conservez ce document précieusement — il est le point de départ des délais de recours."
  },
  {
    question: "Le dégrèvement est-il versé automatiquement ou dois-je le demander ?",
    answer: "En cas d'acceptation, le dégrèvement est accordé d'office par l'administration. Si vous avez déjà payé la taxe, vous recevez un remboursement par virement sur le compte bancaire enregistré auprès des impôts (ou un chèque si aucun RIB n'est enregistré). Si vous êtes en cours de paiement, le dégrèvement est déduit des échéances restantes. Vous n'avez aucune démarche supplémentaire à effectuer."
  },
  {
    question: "Si l'administration accepte ma réclamation, ma taxe foncière sera-t-elle réduite définitivement ?",
    answer: "Oui. La correction de la matrice cadastrale est permanente. Une fois la VLC rectifiée dans les fichiers de l'administration, le nouveau montant s'applique automatiquement à tous les exercices fiscaux futurs, sans qu'il soit nécessaire de renouveler la démarche chaque année. Vous n'avez à agir de nouveau que si des modifications ultérieures (travaux, changements de situation) justifient une mise à jour."
  },
  {
    question: "Puis-je recevoir des intérêts si l'administration a tardé à me rembourser ?",
    answer: "Oui. L'article L.208 du LPF prévoit que si l'administration accorde un dégrèvement après avoir maintenu à tort l'imposition, des intérêts moratoires peuvent être dus au contribuable. Ces intérêts courent à compter de la date d'introduction de la réclamation jusqu'à la date du remboursement effectif. Le taux est fixé par décret et correspond généralement au taux légal. Ces intérêts ne sont pas automatiquement versés — il peut être utile de les demander explicitement."
  }
];

export default function GuideResultatsContestation() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Résultats d'une Contestation de Taxe Foncière : À Quoi S'Attendre"
        description="Que se passe-t-il après votre réclamation de taxe foncière ? Délais, taux d'acceptation, types de décisions, et que faire en cas de rejet."
      />
      <SchemaOrg type="Article" data={{
        headline: "Résultats d'une Contestation de Taxe Foncière : Ce Qui se Passe Après",
        datePublished: "2026-05-21",
        dateModified: "2026-05-21",
        url: `${DOMAIN}/guide/resultats-contestation`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Résultats d'une contestation", url: `${DOMAIN}/guide/resultats-contestation` }
        ]
      }} />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides", href: "/guide/contester-taxe-fonciere" },
            { label: "Résultats d'une contestation" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Résultats d'une Contestation de Taxe Foncière : Ce Qui se Passe Après
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La réclamation est déposée — maintenant l'attente commence. <strong>Que va faire l'administration ? Dans quel délai répondra-t-elle ? Que se passe-t-il en cas d'acceptation ou de rejet ?</strong> Ce guide répond à toutes ces questions pour que vous sachiez exactement à quoi vous attendre.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Calculator className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Pas encore déposé votre réclamation ?</p>
                  <p className="text-muted-foreground text-sm mb-3">Le calcul exact nécessite une expertise technique — vérifiez gratuitement avec notre simulateur avant de démarrer la procédure.</p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Vérifier gratuitement <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les différentes décisions de l'administration
            </h2>
            <p className="text-muted-foreground mb-4">
              Face à votre réclamation, l'administration fiscale peut prendre quatre types de positions :
            </p>

            <div className="space-y-4 mb-8">
              {[
                {
                  icon: CheckCircle2,
                  color: "text-green-600",
                  bg: "bg-green-50 border-green-200",
                  title: "Acceptation totale",
                  desc: "L'administration reconnaît l'intégralité de l'erreur. La base d'imposition est rectifiée dans la matrice cadastrale et un dégrèvement est accordé pour toutes les années contestées. C'est le meilleur résultat possible."
                },
                {
                  icon: CheckCircle2,
                  color: "text-amber-600",
                  bg: "bg-amber-50 border-amber-200",
                  title: "Acceptation partielle",
                  desc: "L'administration reconnaît une partie de l'erreur et accorde un dégrèvement proportionnel à la rectification opérée. La base est corrigée partiellement. Vous pouvez contester la décision partielle et saisir le tribunal administratif pour la partie non acceptée."
                },
                {
                  icon: AlertTriangle,
                  color: "text-red-600",
                  bg: "bg-red-50 border-red-200",
                  title: "Rejet",
                  desc: "L'administration maintient sa position et rejette la réclamation. Elle doit motiver sa décision par écrit. Ce rejet motivé est le point de départ du délai de recours juridictionnel (2 mois pour saisir le tribunal administratif)."
                },
                {
                  icon: Clock,
                  color: "text-gray-600",
                  bg: "bg-gray-50 border-gray-200",
                  title: "Silence (rejet implicite)",
                  desc: "Si l'administration n'a pas répondu dans les 6 mois suivant le dépôt (Art. L.198 A LPF), ce silence vaut rejet implicite. Le délai de recours juridictionnel court à compter de l'expiration du délai de 6 mois."
                },
              ].map((item, i) => (
                <div key={i} className={`border rounded-xl p-5 ${item.bg}`}>
                  <div className="flex items-start gap-3">
                    <item.icon className={`w-6 h-6 mt-0.5 flex-shrink-0 ${item.color}`} />
                    <div>
                      <p className={`font-semibold mb-1 ${item.color}`}>{item.title}</p>
                      <p className="text-muted-foreground text-sm">{item.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Délais de traitement réels
            </h2>
            <p className="text-muted-foreground mb-4">
              Le délai légal maximum de réponse est fixé à <strong>6 mois par l'article L.198 A du LPF</strong>. En pratique, les Services des Impôts des Particuliers (SIP) répondent généralement dans les 2 à 4 mois suivant la réception de la réclamation, selon la complexité du dossier et la charge de travail du service.
            </p>
            <p className="text-muted-foreground mb-4">
              Certains facteurs peuvent allonger ce délai :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Période de forte activité (novembre-janvier) : traitement des avis de taxe foncière et de taxe d'habitation sur les résidences secondaires",
                "Dossiers complexes nécessitant la consultation du service du cadastre ou d'experts locaux",
                "Demande de pièces complémentaires : le délai est suspendu jusqu'à réception des documents demandés",
                "Réclamations couvrant plusieurs années ou plusieurs biens",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <Clock className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {[
                { title: "2-4 mois", desc: "Délai pratique moyen de réponse" },
                { title: "6 mois", desc: "Délai légal maximum (Art. L.198 A LPF)" },
                { title: "2 mois", desc: "Délai de recours après rejet (Art. L.199 LPF)" },
              ].map((item, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-4 text-center">
                  <Clock className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-xl font-bold text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Taux d'acceptation des réclamations
            </h2>
            <p className="text-muted-foreground mb-4">
              Les contestations fondées sur des <strong>erreurs cadastrales documentées</strong> ont un taux d'acceptation élevé. Lorsque la réclamation s'appuie sur des preuves concrètes (données cadastrales officielles incohérentes avec les documents du bien, DPE, actes notariés), l'administration vérifie les données dans sa propre matrice cadastrale et accorde généralement un dégrèvement si l'erreur est avérée.
            </p>
            <p className="text-muted-foreground mb-4">
              En revanche, les réclamations insuffisamment documentées, celles qui se fondent uniquement sur une comparaison avec les voisins, ou celles qui contestent les taux d'imposition (qui ne peuvent pas être contestés individuellement) ont des chances d'aboutir beaucoup plus faibles.
            </p>
            <p className="text-muted-foreground mb-6">
              La qualité du dossier est donc déterminante. Un dossier solide comprend : l'identification précise de l'erreur, les références légales applicables, les pièces justificatives pertinentes, et une argumentation factuelle et juridique cohérente.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment est versé le dégrèvement ?
            </h2>
            <p className="text-muted-foreground mb-4">
              En cas d'acceptation, l'administration émet un <strong>avis de dégrèvement</strong> précisant le montant accordé. Ce montant est remboursé selon deux modalités possibles :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Remboursement par virement bancaire sur le compte enregistré dans votre espace personnel impots.gouv.fr — délai habituel de 2 à 4 semaines après l'avis de dégrèvement",
                "Imputation sur une prochaine échéance fiscale si vous avez encore des sommes à payer — dans ce cas, le montant est déduit d'une prochaine taxe foncière ou d'un autre impôt",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              Si l'administration a tardé à répondre et que ce retard est anormal, l'article L.208 du LPF prévoit la possibilité d'obtenir des <strong>intérêts moratoires</strong>. Ces intérêts compensent le préjudice financier causé par le maintien injustifié de l'imposition. Ils ne sont pas versés automatiquement — il faut en faire la demande explicite.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Que faire en cas de rejet ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Un rejet n'est pas une fin de non-recevoir définitive. Plusieurs options s'offrent à vous :
            </p>

            <div className="space-y-6 mb-8">
              {[
                {
                  step: "1",
                  title: "Lire attentivement la motivation du rejet",
                  desc: "La décision de rejet doit être motivée. Identifiez précisément les points sur lesquels l'administration s'appuie pour rejeter votre demande — c'est le point de départ de votre contre-argumentation."
                },
                {
                  step: "2",
                  title: "Envisager une demande de réexamen hiérarchique",
                  desc: "Avant d'aller au tribunal, vous pouvez adresser une demande de reconsidération au directeur des finances publiques du département. Cette démarche est informelle, ne suspend pas les délais, mais peut parfois aboutir si des éléments nouveaux sont produits."
                },
                {
                  step: "3",
                  title: "Saisir le tribunal administratif dans les 2 mois",
                  desc: "L'article L.199 du LPF ouvre la voie à un recours juridictionnel devant le tribunal administratif dans un délai de 2 mois suivant la notification du rejet. Ce délai est impératif : au-delà, le recours est irrecevable."
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center flex-shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <p className="text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-muted-foreground mb-6">
              La procédure devant le tribunal administratif est gratuite (pas de frais de consignation), mais elle est techniquement complexe. La requête doit être motivée en droit et en fait, et l'administration est représentée par des agents spécialisés en contentieux fiscal. L'assistance d'un avocat ou d'un expert fiscal est vivement recommandée pour maximiser les chances de succès.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              La correction cadastrale est-elle permanente ?
            </h2>
            <p className="text-muted-foreground mb-4">
              C'est l'un des avantages majeurs d'une contestation réussie : <strong>la correction de la matrice cadastrale est permanente</strong>. Une fois la VLC rectifiée dans les fichiers de l'administration, le nouveau montant s'applique automatiquement à tous les exercices fiscaux suivants. Il n'est pas nécessaire de renouveler la démarche chaque année.
            </p>
            <p className="text-muted-foreground mb-6">
              Cette permanence a un impact financier significatif sur le long terme. Si vous obtenez un dégrèvement de 300 € pour l'année en cours, cela signifie que votre taxe foncière sera également réduite d'environ 300 € (hors évolution des taux) pour chaque année future. Sur 20 ans, l'économie cumulée représente plusieurs milliers d'euros.
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">Prêt à vérifier votre taxe foncière ?</h3>
              <p className="text-muted-foreground mb-4">Le calcul exact nécessite une expertise technique — vérifiez gratuitement avec notre simulateur. Commission uniquement si vous gagnez.</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Lancer l'analyse gratuite <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Questions fréquentes sur les résultats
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
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Délais pour Contester sa Taxe Foncière", href: "/guide/delais-contestation-taxe-fonciere" },
                { title: "Comment Lire son Avis de Taxe Foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
                { title: "Surface Pondérée et Taxe Foncière", href: "/guide/surface-ponderee" },
                { title: "TEOM : Comment Contester", href: "/guide/teom-contestation" },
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
