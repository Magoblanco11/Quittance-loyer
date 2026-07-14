import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, Clock, AlertTriangle, CheckCircle2, Scale } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "J'ai reçu mon avis de taxe foncière 2024 en octobre 2024 — jusqu'à quand puis-je contester ?",
    answer: "Vous avez jusqu'au 31 décembre 2025 pour déposer votre réclamation concernant la taxe foncière 2024. C'est le délai prévu par l'article R*. 196-2 du LPF : jusqu'au 31 décembre de l'année suivant la mise en recouvrement. Ne tardez pas : passé cette date, le droit de réclamation est définitivement perdu pour cet avis."
  },
  {
    question: "Puis-je contester plusieurs années en même temps ?",
    answer: "Oui. Si l'erreur cadastrale existe depuis plusieurs années, vous pouvez présenter une réclamation couvrant toutes les années non prescrites dans une seule démarche. Par exemple, en 2026, vous pouvez contester les avis 2024 et 2025 (délai encore ouvert) ainsi que 2023 si ce délai n'est pas encore expiré selon la date exacte de mise en recouvrement."
  },
  {
    question: "L'administration ne m'a pas répondu depuis 6 mois — que se passe-t-il ?",
    answer: "Selon l'article L.198 A du LPF, l'absence de réponse de l'administration dans un délai de 6 mois vaut rejet implicite de votre réclamation. À partir de ce moment, vous disposez d'un délai de 2 mois pour saisir le tribunal administratif compétent (article L.199 du LPF). Il est conseillé d'adresser une relance écrite au SIP avant d'initier un recours juridictionnel."
  },
  {
    question: "Mon recours devant le tribunal administratif a-t-il un coût ?",
    answer: "La procédure devant le tribunal administratif en matière fiscale est gratuite (pas de droit de timbre ni de consignation). Cependant, elle est techniquement complexe : la requête doit être motivée en droit et en fait, et l'administration est représentée par des agents spécialisés. L'assistance d'un conseil (avocat ou expert fiscal) est recommandée pour maximiser vos chances."
  }
];

export default function GuideDelaisContestationTaxeFonciere() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Délais pour Contester sa Taxe Foncière : Ce Que Dit la Loi"
        description="Tout savoir sur les délais légaux pour contester votre taxe foncière : date limite de réclamation, délai de réponse de l'administration, recours en cas de rejet."
      />
      <SchemaOrg type="Article" data={{
        headline: "Délais pour Contester sa Taxe Foncière : Ce Que Dit la Loi",
        datePublished: "2026-05-21",
        dateModified: "2026-05-21",
        url: `${DOMAIN}/guide/delais-contestation-taxe-fonciere`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Délais de contestation", url: `${DOMAIN}/guide/delais-contestation-taxe-fonciere` }
        ]
      }} />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides", href: "/guide/contester-taxe-fonciere" },
            { label: "Délais de contestation" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Délais pour Contester sa Taxe Foncière : Guide Juridique Complet
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Le délai est <strong>la contrainte absolue de toute contestation fiscale</strong>. Une réclamation parfaitement fondée, déposée un jour après l'expiration du délai légal, sera irrecevable. Connaître et respecter ces délais est donc la première priorité de tout propriétaire souhaitant contester sa taxe foncière.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Délai impératif : 31 décembre de l'année N+1</p>
                  <p className="text-muted-foreground text-sm">Pour la taxe foncière 2025, vous avez jusqu'au 31 décembre 2026. Pour 2026, jusqu'au 31 décembre 2027. Passé ce délai, le droit de réclamation est définitivement perdu.</p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Le délai de réclamation : jusqu'au 31 décembre N+1
            </h2>
            <p className="text-muted-foreground mb-4">
              Le délai de réclamation est fixé par l'article R*. 196-2 du Livre des Procédures Fiscales (LPF). Il expire le <strong>31 décembre de l'année suivant celle de la mise en recouvrement</strong> de l'imposition contestée. La mise en recouvrement correspond généralement à la date de mise en ligne ou d'envoi de l'avis, en octobre de chaque année.
            </p>

            <div className="overflow-x-auto mb-8">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-muted">
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Taxe foncière</th>
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Date limite de réclamation</th>
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Statut en 2026</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border px-4 py-2 font-medium text-foreground">2023</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">31 décembre 2024</td>
                    <td className="border border-border px-4 py-2 text-red-600 font-medium">Expiré</td>
                  </tr>
                  <tr className="bg-muted/30">
                    <td className="border border-border px-4 py-2 font-medium text-foreground">2024</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">31 décembre 2025</td>
                    <td className="border border-border px-4 py-2 text-red-600 font-medium">Expiré</td>
                  </tr>
                  <tr>
                    <td className="border border-border px-4 py-2 font-medium text-foreground">2025</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">31 décembre 2026</td>
                    <td className="border border-border px-4 py-2 text-green-600 font-medium">Ouvert</td>
                  </tr>
                  <tr className="bg-muted/30">
                    <td className="border border-border px-4 py-2 font-medium text-foreground">2026</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">31 décembre 2027</td>
                    <td className="border border-border px-4 py-2 text-green-600 font-medium">Ouvert</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-muted-foreground mb-6">
              Ce délai s'applique à la première réclamation auprès de l'administration fiscale. Les délais de recours ultérieurs (recours juridictionnel en cas de rejet) sont distincts et courent à compter de la notification de la décision de l'administration.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Puis-je réclamer pour plusieurs années ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Oui. Si une erreur cadastrale — par exemple une erreur de surface pondérée ou de catégorie — existe depuis plusieurs années, vous pouvez présenter une réclamation couvrant <strong>toutes les années non prescrites simultanément</strong>. C'est non seulement possible, mais recommandé pour maximiser le dégrèvement obtenu.
            </p>
            <p className="text-muted-foreground mb-4">
              En pratique, en 2026, vous pouvez contester les avis de taxe foncière 2025 (délai ouvert jusqu'au 31/12/2026) et 2026 (délai ouvert jusqu'au 31/12/2027). Si l'erreur remonte à plus loin, les années antérieures à 2025 sont prescrites et ne peuvent plus faire l'objet d'une réclamation.
            </p>
            <p className="text-muted-foreground mb-6">
              Pour estimer le dégrèvement potentiel cumulé sur plusieurs années, il faut recalculer la base d'imposition correcte pour chaque exercice fiscal et appliquer les taux en vigueur pour chacune des années concernées. Ce calcul rétroactif est complexe — le calcul exact nécessite une expertise technique, vérifiez gratuitement avec notre simulateur.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Le délai de réponse de l'administration
            </h2>
            <p className="text-muted-foreground mb-4">
              Une fois votre réclamation déposée, l'administration dispose d'un délai légal pour y répondre. Ce délai est fixé par l'<strong>article L.198 A du LPF : 6 mois maximum</strong> à compter de la réception de la réclamation. Au-delà de ce délai, l'absence de réponse équivaut à un rejet implicite, ce qui ouvre la voie à un recours juridictionnel.
            </p>
            <p className="text-muted-foreground mb-4">
              En pratique, la plupart des dossiers reçoivent une réponse dans un délai de 2 à 4 mois. Les périodes de novembre à janvier sont plus chargées pour les services des impôts des particuliers (SIP), en raison du traitement des avis de taxe foncière et de taxe d'habitation sur les résidences secondaires.
            </p>
            <p className="text-muted-foreground mb-6">
              Le SIP peut vous adresser une demande de pièces complémentaires. Dans ce cas, le délai de 6 mois est suspendu jusqu'à la réception de ces pièces. Il est donc important de répondre rapidement à toute demande d'information.
            </p>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {[
                { icon: Clock, title: "31 déc. N+1", desc: "Date limite de réclamation" },
                { icon: Clock, title: "6 mois max", desc: "Délai légal de réponse (Art. L.198 A LPF)" },
                { icon: Scale, title: "2 mois", desc: "Délai recours tribunal après rejet" },
              ].map((item, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-4 text-center">
                  <item.icon className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-xl font-bold text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Que faire en cas de rejet ?
            </h2>
            <p className="text-muted-foreground mb-4">
              En cas de rejet de votre réclamation, l'administration est tenue de vous notifier une <strong>décision motivée</strong>. Cette motivation est précieuse : elle vous indique les arguments retenus par l'administration et les points sur lesquels elle conteste votre démarche.
            </p>
            <p className="text-muted-foreground mb-4">
              À compter de la notification de la décision de rejet, vous disposez d'un délai de <strong>2 mois pour saisir le tribunal administratif</strong> compétent, conformément à l'article L.199 du LPF. Ce recours juridictionnel est la voie de droit de second niveau — l'instance indépendante qui tranchera le litige.
            </p>
            <p className="text-muted-foreground mb-6">
              Avant d'initier un recours contentieux, il peut être utile d'adresser une demande de réexamen hiérarchique au directeur des finances publiques du département. Cette démarche amiable est informelle mais peut parfois aboutir sans passer par le tribunal, notamment si des éléments nouveaux sont produits.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment déposer sa réclamation dans les délais
            </h2>
            <p className="text-muted-foreground mb-4">
              Trois voies officielles permettent de déposer une réclamation fiscale :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Courrier recommandé avec accusé de réception adressé au SIP dont dépend le bien — la date de référence est le cachet postal",
                "Dépôt en ligne via votre espace personnel sur impots.gouv.fr (rubrique 'Contacts et rendez-vous' > 'Signaler une erreur') — la date de référence est l'accusé de réception électronique",
                "Dépôt physique au guichet du SIP compétent — demandez un récépissé daté",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              Dans tous les cas, conservez une preuve de dépôt datée. En cas de contestation sur le respect du délai, c'est cette preuve qui fera foi. Notre plateforme génère automatiquement un dossier de réclamation complet et horodaté, prêt à être transmis au SIP compétent.
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">Ne laissez pas expirer votre délai</h3>
              <p className="text-muted-foreground mb-4">Le calcul exact nécessite une expertise technique — vérifiez gratuitement avec notre simulateur avant que le délai ne soit dépassé.</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier gratuitement <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Questions fréquentes sur les délais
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
                { title: "Comment Lire son Avis de Taxe Foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
                { title: "Surface Pondérée et Taxe Foncière", href: "/guide/surface-ponderee" },
                { title: "Résultats d'une Contestation", href: "/guide/resultats-contestation" },
                { title: "Taxe Foncière sur Propriétés Bâties", href: "/guide/taxe-fonciere-proprietes-baties" },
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
