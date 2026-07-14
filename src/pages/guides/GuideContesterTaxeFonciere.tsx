import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, Calculator, Clock, CheckCircle2, AlertTriangle, Scale } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

export default function GuideContesterTaxeFonciere() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead ogType="article"
        title="Contester sa Taxe Foncière — Guide 2026"
        description="Guide pour contester votre taxe foncière : délais, procédure, modèle de lettre et arguments légaux. Réclamation étape par étape."
      />
      <SchemaOrg type="Article" data={{
        headline: "Comment Contester sa Taxe Foncière en 2026 — Guide Complet",
        datePublished: "2026-03-08",
        dateModified: "2026-06-09",
        url: `${DOMAIN}/guide/contester-taxe-fonciere`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="HowTo" data={{
        name: "Comment contester sa taxe foncière",
        description: "Procédure complète pour contester votre taxe foncière auprès du centre des finances publiques.",
        totalTime: "PT30M",
        estimatedCost: { "@type": "MonetaryAmount", currency: "EUR", value: "0" },
        step: [
          {
            "@type": "HowToStep",
            "position": 1,
            "name": "Identifier l'erreur",
            "text": "Comparez les informations de votre avis de taxe foncière avec la réalité de votre bien. Vérifiez la surface, la catégorie, et les éléments de confort déclarés."
          },
          {
            "@type": "HowToStep",
            "position": 2,
            "name": "Rassembler les justificatifs",
            "text": "Réunissez les preuves : diagnostic DPE, plans du bien, photos, acte de vente mentionnant la surface, rapports d'expertise."
          },
          {
            "@type": "HowToStep",
            "position": 3,
            "name": "Rédiger la réclamation",
            "text": "Adressez votre réclamation au centre des finances publiques dont dépend votre bien. Mentionnez les références légales (LPF Art. L.190, R*.196-2) et détaillez les erreurs constatées."
          },
          {
            "@type": "HowToStep",
            "position": 4,
            "name": "Envoyer et suivre",
            "text": "Envoyez votre réclamation par courrier recommandé avec accusé de réception, ou via votre espace personnel impots.gouv.fr. Délai limite : 31 décembre de l'année N+1."
          }
        ]
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Contester sa taxe foncière", url: `${DOMAIN}/guide/contester-taxe-fonciere` }
        ]
      }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides" },
            { label: "Contester sa taxe foncière" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Comment Contester sa Taxe Foncière en 2026 : Guide Complet
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Chaque année, <strong>des millions de propriétaires français paient une taxe foncière trop élevée</strong> sans le savoir. Selon les estimations, environ 30% des avis d'imposition contiennent des erreurs de calcul. La bonne nouvelle ? Vous avez le droit de contester, et la procédure est gratuite.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Calculator className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Vérifiez gratuitement votre taxe foncière</p>
                  <p className="text-muted-foreground text-sm mb-3">Notre simulateur recalcule votre valeur locative cadastrale en 5 minutes selon la méthode officielle DGFIP.</p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Lancer l'analyse gratuite <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Pourquoi contester sa taxe foncière ?
            </h2>
            <p className="text-muted-foreground mb-4">
              La taxe foncière est calculée à partir de la <strong>valeur locative cadastrale (VLC)</strong>, une estimation du loyer théorique de votre bien établie en 1970. Au fil des décennies, des erreurs se sont accumulées dans les fichiers cadastraux : surfaces mal mesurées, catégories inadaptées, éléments de confort fictifs.
            </p>
            <p className="text-muted-foreground mb-6">
              Une erreur de catégorie cadastrale peut entraîner un <strong>surcoût de 20 à 40%</strong> sur votre taxe foncière. Et ces erreurs se répètent chaque année, puisqu'elles sont intégrées dans la base de calcul permanente.
            </p>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {[
                { icon: AlertTriangle, title: "30%", desc: "des avis contiennent une erreur" },
                { icon: Scale, title: "352€", desc: "économie moyenne obtenue" },
                { icon: Clock, title: "2-6 mois", desc: "délai de réponse de l'administration" },
              ].map((item, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-4 text-center">
                  <item.icon className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les bases légales de la contestation
            </h2>
            <p className="text-muted-foreground mb-4">
              La contestation de la taxe foncière est un <strong>droit fondamental du contribuable</strong>, encadré par le Livre des Procédures Fiscales (LPF). Voici les textes de référence :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Article L. 190 du LPF : droit de présenter une réclamation contentieuse",
                "Article R*. 190-1 du LPF : modalités de la réclamation",
                "Article R*. 196-2 du LPF : délai de réclamation jusqu'au 31 décembre de l'année suivant la mise en recouvrement",
                "Article 1498 du CGI : méthode de détermination de la valeur locative cadastrale"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les motifs de contestation les plus fréquents
            </h2>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              1. Erreur de surface
            </h3>
            <p className="text-muted-foreground mb-4">
              C'est l'erreur la plus courante. La surface pondérée utilisée par l'administration ne correspond pas à la surface réelle de votre bien. Les pièces sont parfois comptées deux fois, les surfaces annexes sont surévaluées, ou les murs et cloisons ne sont pas correctement déduits.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              2. Mauvaise catégorie cadastrale
            </h3>
            <p className="text-muted-foreground mb-4">
              Il existe 8 catégories de locaux d'habitation (de « grand luxe » à « très médiocre »). Un bien classé en catégorie 4 (« bien ») au lieu de catégorie 5 (« assez bien ») verra sa valeur locative augmenter significativement. La catégorie doit correspondre à l'état réel du bien.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              3. Éléments de confort fictifs
            </h3>
            <p className="text-muted-foreground mb-4">
              Chaque élément de confort (baignoire, WC, lavabo, chauffage central, etc.) ajoute une <strong>équivalence superficielle</strong> à la surface pondérée. Si l'administration compte des équipements qui n'existaient pas en 1970 ou qui n'existent plus, votre base d'imposition est artificiellement gonflée.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              4. Erreur de coefficient de situation
            </h3>
            <p className="text-muted-foreground mb-4">
              Le coefficient de situation générale et particulière reflète l'emplacement du bien. Des nuisances (route, voie ferrée), un vis-à-vis ou un environnement dégradé doivent être pris en compte avec un coefficient inférieur à 1.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              La procédure de contestation étape par étape
            </h2>

            <div className="space-y-6 mb-8">
              {[
                {
                  step: "1",
                  title: "Identifier l'erreur",
                  desc: "Comparez les informations de votre avis de taxe foncière avec la réalité de votre bien. Vérifiez la surface, la catégorie, et les éléments de confort déclarés."
                },
                {
                  step: "2",
                  title: "Rassembler les justificatifs",
                  desc: "Réunissez les preuves : diagnostic DPE, plans du bien, photos, acte de vente mentionnant la surface, rapports d'expertise."
                },
                {
                  step: "3",
                  title: "Rédiger la réclamation",
                  desc: "Adressez votre réclamation au centre des finances publiques dont dépend votre bien. Mentionnez les références légales et détaillez les erreurs constatées."
                },
                {
                  step: "4",
                  title: "Envoyer et suivre",
                  desc: "Envoyez votre réclamation par courrier recommandé avec accusé de réception, ou via votre espace personnel impots.gouv.fr. L'administration a 6 mois pour répondre."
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

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les délais à respecter
            </h2>
            <p className="text-muted-foreground mb-4">
              Vous pouvez contester votre taxe foncière <strong>jusqu'au 31 décembre de l'année suivant la mise en recouvrement</strong>. Par exemple, pour la taxe foncière 2024, la date limite est le 31 décembre 2025. Pour la taxe 2025, vous avez jusqu'au 31 décembre 2026.
            </p>
            <p className="text-muted-foreground mb-6">
              En cas de succès, le remboursement peut être rétroactif. Si l'erreur existe depuis plusieurs années, vous pouvez demander un dégrèvement pour les années non prescrites.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Automatisez votre contestation avec MaTaxeFoncière
            </h2>
            <p className="text-muted-foreground mb-6">
              Notre plateforme automatise l'intégralité du processus : analyse de votre avis d'imposition, recalcul de la valeur locative cadastrale selon la méthode officielle DGFIP, détection des erreurs, et constitution du dossier de réclamation complet. Le tout en quelques minutes, sans aucune connaissance fiscale requise.
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center">
              <h3 className="text-2xl font-bold text-foreground mb-3">Prêt à vérifier votre taxe foncière ?</h3>
              <p className="text-muted-foreground mb-4">Analyse gratuite en 5 minutes • Commission uniquement si vous gagnez</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Lancer l'analyse gratuite <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Articles connexes
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Valeur Locative Cadastrale : Tout Comprendre", href: "/guide/valeur-locative-cadastrale" },
                { title: "Comment est Calculée la Taxe Foncière ?", href: "/guide/calcul-taxe-fonciere" },
                { title: "Exonérations de Taxe Foncière", href: "/guide/exoneration-taxe-fonciere" },
                { title: "Ma Taxe Foncière est Trop Élevée : Que Faire ?", href: "/guide/taxe-fonciere-trop-elevee" },
                { title: "Taxe Foncière 2026 : Hausse et Comment Payer Moins", href: "/guide/taxe-fonciere-2026" },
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
