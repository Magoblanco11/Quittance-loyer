import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, AlertTriangle, CheckCircle2, Search, Calculator } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "Où trouver la valeur locative cadastrale sur mon avis de taxe foncière ?",
    answer: "La valeur locative cadastrale brute n'apparaît pas directement sur l'avis. Ce que vous voyez est le revenu cadastral, qui est la VLC après abattement de 50% prévu par l'article 1388 du CGI. Pour obtenir la VLC brute, il faut donc doubler la base d'imposition indiquée sur votre avis."
  },
  {
    question: "Mon avis de taxe foncière mentionne des exonérations — sont-elles automatiques ?",
    answer: "Certaines exonérations sont automatiques (constructions neuves Art. 1383 CGI, logements sociaux), d'autres nécessitent une demande préalable (rénovation énergétique Art. 1383-0 B CGI, personnes âgées Art. 1390-1391 CGI). Si vous remplissez les conditions d'une exonération non appliquée, vous pouvez en faire la demande rétroactive dans les délais de prescription."
  },
  {
    question: "La TEOM sur mon avis peut-elle être contestée séparément de la taxe foncière ?",
    answer: "Oui. La TEOM (Taxe d'Enlèvement des Ordures Ménagères) est calculée sur la même base VLC que la taxe foncière. Si la base est erronée, la TEOM est automatiquement surévaluée et peut faire l'objet d'une réclamation distincte ou conjointe. De plus, si votre bien n'est pas desservi par le service de collecte, vous pouvez contester la TEOM indépendamment (Art. 1521 CGI)."
  }
];

export default function GuideCommentLireAvisTaxeFonciere() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Comment Lire son Avis de Taxe Foncière : Guide Détaillé 2026"
        description="Décryptez votre avis de taxe foncière ligne par ligne : revenu cadastral, taux, TEOM, bases légales et points à vérifier pour détecter les erreurs."
      />
      <SchemaOrg type="Article" data={{
        headline: "Comment Lire son Avis de Taxe Foncière : Guide Détaillé 2026",
        datePublished: "2026-05-21",
        dateModified: "2026-05-21",
        url: `${DOMAIN}/guide/comment-lire-avis-taxe-fonciere`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Comment lire son avis de taxe foncière", url: `${DOMAIN}/guide/comment-lire-avis-taxe-fonciere` }
        ]
      }} />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides", href: "/guide/contester-taxe-fonciere" },
            { label: "Comment lire son avis de taxe foncière" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Comment Lire son Avis de Taxe Foncière : Guide Complet
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Chaque année en octobre, <strong>près de 35 millions de propriétaires français</strong> reçoivent leur avis de taxe foncière. La plupart règlent la somme sans l'examiner. Pourtant, cet avis contient des données qui, si elles sont erronées, vous font payer plus que vous ne le devez — parfois depuis des décennies.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Search className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Vérifiez si votre avis contient une erreur</p>
                  <p className="text-muted-foreground text-sm mb-3">Notre simulateur analyse votre situation et détecte les anomalies en quelques minutes — gratuitement.</p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Analyser mon avis gratuitement <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              La structure de l'avis de taxe foncière
            </h2>
            <p className="text-muted-foreground mb-4">
              Un avis de taxe foncière est structuré en plusieurs blocs distincts. Chacun contient des informations spécifiques qu'il est utile de comprendre pour vérifier l'exactitude du calcul.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Bloc 1 : Identification du contribuable et du bien
            </h3>
            <p className="text-muted-foreground mb-4">
              Ce premier bloc identifie le propriétaire redevable (ou l'usufruitier) et le bien immobilier concerné. Vous y trouvez la <strong>référence cadastrale</strong> du bien, composée de la commune, du préfixe de section, du numéro de section et du numéro de parcelle. Cette référence est votre identifiant fiscal immobilier — conservez-la, elle sera nécessaire pour toute démarche de contestation. Vérifiez que l'adresse et la désignation du bien correspondent bien à votre propriété.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Bloc 2 : La base d'imposition — le revenu cadastral
            </h3>
            <p className="text-muted-foreground mb-4">
              C'est <strong>la ligne la plus importante de votre avis</strong>. Le revenu cadastral est la base sur laquelle sont appliqués tous les taux d'imposition. Il s'agit de la valeur locative cadastrale (VLC) de votre bien, diminuée de l'abattement légal de 50% prévu par l'article 1388 du Code général des impôts. Toute erreur dans la VLC se répercute mécaniquement sur l'ensemble de votre imposition.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Bloc 3 : Les taux d'imposition
            </h3>
            <p className="text-muted-foreground mb-4">
              Ce bloc détaille les taux votés par chaque collectivité locale qui perçoit une part de la taxe foncière : la commune, l'établissement public de coopération intercommunale (EPCI ou groupement), et éventuellement d'autres taxes additionnelles comme la TEOM ou la GEMAPI. Chaque taux est exprimé en pourcentage et s'applique au revenu cadastral.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Bloc 4 : Le détail des cotisations
            </h3>
            <p className="text-muted-foreground mb-4">
              C'est ici que vous voyez le résultat du calcul pour chaque taxe : revenu cadastral × taux = montant de la cotisation. Le total de l'ensemble de ces cotisations constitue le montant global à payer. Si une frais de gestion de l'État s'appliquent (généralement 1%), ils apparaissent également dans ce bloc.
            </p>

            <h3 className="text-xl font-semibold text-foreground mt-6 mb-3">
              Bloc 5 : Les exonérations et abattements appliqués
            </h3>
            <p className="text-muted-foreground mb-4">
              Ce bloc, lorsqu'il est présent, liste les réductions appliquées à votre taxe. Il peut s'agir d'exonérations temporaires (construction neuve, rénovation énergétique) ou permanentes (logement social, propriétaire âgé à faibles revenus). Son absence ne signifie pas que vous n'avez droit à aucune exonération — cela peut simplement vouloir dire qu'aucune n'a été appliquée, à tort ou à raison.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Le revenu cadastral : la donnée la plus importante
            </h2>
            <p className="text-muted-foreground mb-4">
              Le revenu cadastral est le point de départ de tout le calcul. Il est déterminé par une formule encadrée par l'article 1388 du CGI : <em>Revenu cadastral = Valeur Locative Cadastrale × 50%</em>. La VLC elle-même est calculée selon des règles fixées lors de la révision générale des évaluations foncières de 1970, sur la base des caractéristiques physiques et de confort du bien à cette époque.
            </p>
            <p className="text-muted-foreground mb-4">
              <strong>C'est cette base qui peut être erronée.</strong> Si la surface enregistrée dans les fichiers cadastraux est incorrecte, si la catégorie attribuée au bien ne correspond pas à sa réalité en 1970, ou si des éléments de confort ont été mal recensés, la VLC est faussée — et avec elle, l'intégralité de votre imposition.
            </p>
            <p className="text-muted-foreground mb-6">
              Comment repérer une anomalie ? Vous pouvez comparer votre revenu cadastral avec celui de biens similaires dans votre commune en consultant le site des impôts (espace "Gérer mes biens immobiliers"). Un écart significatif peut révéler une erreur dans votre dossier cadastral. Le calcul exact nécessite une expertise technique — vérifiez gratuitement avec notre simulateur.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Attention aux données de 1970</p>
                  <p className="text-muted-foreground text-sm">La VLC est figée à l'état du bien en 1970, actualisée par des coefficients légaux. Des travaux réalisés après 1970 ne modifient pas automatiquement la VLC — mais des erreurs dans les données d'origine persistent indéfiniment.</p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les taux d'imposition sur votre avis
            </h2>
            <p className="text-muted-foreground mb-4">
              Les taux qui apparaissent sur votre avis sont votés chaque année par les assemblées délibérantes des collectivités locales : conseil municipal pour le taux communal, conseil communautaire pour le taux intercommunal. Le taux TEOM est voté par la collectivité gérant le service de collecte des ordures ménagères. Le taux GEMAPI (Gestion des milieux aquatiques et prévention des inondations) est voté par l'EPCI compétent.
            </p>
            <p className="text-muted-foreground mb-4">
              Ces taux ne sont pas contestables directement par le contribuable : ils relèvent des décisions démocratiques des collectivités. En revanche, ils s'appliquent à la base d'imposition — et c'est cette base qui peut faire l'objet d'une réclamation.
            </p>
            <p className="text-muted-foreground mb-6">
              À titre indicatif, les fourchettes nationales observées sont : taux communal entre 10% et 55% (médiane autour de 20%), taux intercommunal entre 0% et 30%, taux TEOM entre 5% et 20%. Un taux particulièrement élevé dans votre commune est une information utile pour apprécier votre situation globale, même s'il ne peut pas faire l'objet d'une contestation individuelle.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              La TEOM sur votre avis
            </h2>
            <p className="text-muted-foreground mb-4">
              La Taxe d'Enlèvement des Ordures Ménagères (TEOM) apparaît sur votre avis de taxe foncière en tant que taxe additionnelle. Elle est calculée selon la même mécanique que la taxe foncière principale : base × taux TEOM = cotisation TEOM. La base utilisée est identique à celle de la taxe foncière — c'est-à-dire le revenu cadastral.
            </p>
            <p className="text-muted-foreground mb-4">
              Son fondement légal se trouve aux articles 1520 à 1526 du CGI. La TEOM est contestable dans deux cas distincts : d'une part si la base d'imposition (VLC) est erronée — dans ce cas le dégrèvement TEOM s'ajoute au dégrèvement de taxe foncière ; d'autre part si le service d'enlèvement des ordures ménagères ne bénéficie pas à votre immeuble (Art. 1521 CGI), par exemple si votre bien est situé en dehors de la zone de collecte ou dispose d'un mode de traitement propre.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les 5 signes que votre avis contient une erreur
            </h2>
            <ul className="space-y-3 mb-6">
              {[
                "Votre revenu cadastral a augmenté fortement d'une année sur l'autre sans raison apparente (hors revalorisation annuelle légale)",
                "La surface indiquée dans vos actes notariés ou votre diagnostic DPE diffère significativement des données cadastrales consultables sur impots.gouv.fr",
                "Des éléments de confort sont mentionnés dans votre dossier cadastral mais n'existent pas dans votre bien (ou n'existaient pas en 1970)",
                "La catégorie cadastrale de votre bien (de 1 « grand luxe » à 8 « très médiocre ») ne correspond pas à l'état du logement tel qu'il était en 1970",
                "Votre taxe foncière est significativement plus élevée que celle de voisins avec des biens similaires dans la même rue"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Que faire si vous détectez une erreur ?
            </h2>
            <p className="text-muted-foreground mb-4">
              Si vous suspectez une erreur dans votre avis, vous disposez d'un droit de réclamation encadré par l'article L.190 du Livre des Procédures Fiscales. La réclamation doit être déposée avant le 31 décembre de l'année suivant la mise en recouvrement de l'avis contesté (Art. R*. 196-2 LPF). Elle est gratuite et ne nécessite pas de mandataire.
            </p>
            <p className="text-muted-foreground mb-4">
              Avant de rédiger une réclamation, il est indispensable de documenter précisément l'erreur : recueillir les éléments du dossier cadastral, comparer avec les documents en votre possession (DPE, acte notarié, plans), et constituer un dossier argumenté. <strong>Le calcul exact de la VLC est complexe et nécessite une expertise technique</strong> — ne tentez pas de le reconstituer seul au risque de présenter des arguments inexacts.
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">Le calcul exact nécessite une expertise technique</h3>
              <p className="text-muted-foreground mb-4">Vérifiez gratuitement avec notre simulateur — il recalcule votre VLC selon la méthode officielle DGFIP.</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier gratuitement <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Questions fréquentes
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
                { title: "Réévaluation Taxe Foncière 2025-2026", href: "/guide/revalorisation-taxe-fonciere" },
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Surface Pondérée et Taxe Foncière", href: "/guide/surface-ponderee" },
                { title: "Délais pour Contester sa Taxe Foncière", href: "/guide/delais-contestation-taxe-fonciere" },
                { title: "TEOM : Comment Contester", href: "/guide/teom-contestation" },
                { title: "Résultats d'une Contestation", href: "/guide/resultats-contestation" },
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
