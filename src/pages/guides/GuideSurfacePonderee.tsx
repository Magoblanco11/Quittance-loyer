import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, AlertTriangle, CheckCircle2, Calculator, Info } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "La surface pondérée est-elle la même que la surface Carrez ?",
    answer: "Non. La surface Carrez (loi de 1996) mesure la superficie privative des lots de copropriété en excluant les surfaces inférieures à 1,80 m de hauteur. La surface pondérée utilisée pour la taxe foncière est calculée selon les règles de 1970 et intègre des coefficients selon l'usage des pièces, ainsi que les équivalences de confort (sanitaires, chauffage). Elle inclut également les caves et garages avec des coefficients réduits, ce que la surface Carrez n'intègre pas."
  },
  {
    question: "Comment puis-je connaître la surface pondérée retenue par l'administration pour mon bien ?",
    answer: "Vous pouvez consulter votre dossier cadastral en vous connectant à votre espace personnel sur impots.gouv.fr (rubrique 'Gérer mes biens immobiliers') ou en vous rendant au Service des Impôts des Particuliers dont dépend votre bien. Le dossier cadastral détaille la surface pondérée totale, la décomposition par local, et les éléments de confort recensés."
  },
  {
    question: "Si j'ai fait des travaux d'extension depuis 1970, sont-ils pris en compte dans la surface pondérée ?",
    answer: "Oui, les extensions réalisées après 1970 doivent être déclarées à l'administration fiscale (formulaire H1 ou H2 selon le type de bien). Elles sont censées avoir été intégrées dans le dossier cadastral. Si vous avez fait des travaux déclarés mais que la surface cadastrale n'a pas été mise à jour, ou si des travaux ont été enregistrés alors qu'ils n'ont pas été réalisés, cela constitue une erreur contestable."
  }
];

export default function GuideSurfacePonderee() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Surface Pondérée Taxe Foncière : Définition et Rôle"
        description="Comprendre la surface pondérée utilisée pour le calcul de la taxe foncière : ce que c'est, pourquoi elle peut être erronée, et comment la faire corriger."
      />
      <SchemaOrg type="Article" data={{
        headline: "Surface Pondérée Taxe Foncière : Définition et Rôle",
        datePublished: "2026-05-21",
        dateModified: "2026-05-21",
        url: `${DOMAIN}/guide/surface-ponderee`,
        author: { "@type": "Organization", name: "MaTaxeFoncière.fr" }
      }} />
      <SchemaOrg type="BreadcrumbList" data={{
        items: [
          { name: "Accueil", url: DOMAIN },
          { name: "Guides", url: `${DOMAIN}/guides` },
          { name: "Surface pondérée", url: `${DOMAIN}/guide/surface-ponderee` }
        ]
      }} />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[
            { label: "Guides", href: "/guide/contester-taxe-fonciere" },
            { label: "Surface pondérée" }
          ]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Surface Pondérée et Taxe Foncière : Ce Qu'il Faut Savoir
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La surface pondérée n'est ni la surface Carrez, ni la surface habitable. C'est une notion propre au droit fiscal, introduite lors de la révision cadastrale de 1970, et c'est <strong>la source principale d'erreurs dans le calcul de la taxe foncière</strong>. Comprendre ce concept est essentiel pour vérifier si vous payez le juste montant.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Calculator className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Votre surface pondérée est-elle exacte ?</p>
                  <p className="text-muted-foreground text-sm mb-3">Notre simulateur vérifie la cohérence de votre dossier cadastral et détecte les anomalies de surface — gratuitement.</p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Vérifier gratuitement <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Qu'est-ce que la surface pondérée ?
            </h2>
            <p className="text-muted-foreground mb-4">
              La surface pondérée est la mesure de superficie utilisée par l'administration fiscale pour déterminer la valeur locative cadastrale (VLC) de votre bien. Elle a été introduite lors de la révision générale des évaluations foncières de 1970, dont les données constituent encore aujourd'hui la base de calcul de la taxe foncière.
            </p>
            <p className="text-muted-foreground mb-4">
              Contrairement à une simple mesure de superficie, la surface pondérée intègre plusieurs dimensions :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "La surface physique réelle de chaque pièce et dépendance",
                "Des coefficients pondérateurs selon l'usage des locaux (pièce principale, cuisine, salle de bain, WC, couloir, cave, garage, grenier...)",
                "Des équivalences de superficie ajoutées pour les éléments de confort recensés en 1970 (baignoire, douche, WC intérieur, lavabo, eau chaude, chauffage central)",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              Le résultat est une superficie exprimée en mètres carrés qui dépasse généralement la surface habitable ou la surface Carrez, car elle intègre les dépendances avec des coefficients réduits et les équivalences de confort. C'est cette surface pondérée qui sert de base au calcul de la valeur locative cadastrale, selon les tarifs de référence au m² fixés pour chaque commune en 1970.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Pourquoi la surface pondérée est souvent erronée
            </h2>
            <p className="text-muted-foreground mb-4">
              Les données cadastrales ont été saisies manuellement en 1970 lors de la révision générale des évaluations. Ces informations n'ont, pour l'essentiel, <strong>jamais été revérifiées systématiquement depuis lors</strong>. L'administration fiscale se fonde sur les données disponibles dans sa matrice cadastrale, qui peut contenir des erreurs vieilles de plus de 50 ans.
            </p>
            <p className="text-muted-foreground mb-4">
              Les erreurs les plus fréquemment constatées sont :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Pièces comptées deux fois ou mauvaise affectation des pièces (une chambre enregistrée comme deux pièces distinctes)",
                "Surfaces annexes surévaluées : cave, garage ou grenier comptés avec un coefficient trop élevé ou intégrés dans les pièces principales",
                "Éléments de confort fictifs : équipements recensés qui n'existaient pas en 1970 ou qui n'existent plus",
                "Murs et cloisons intégrés dans la surface nette alors qu'ils devraient être déduits",
                "Erreurs de transcription lors de la saisie initiale des fiches cadastrales en 1970",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              Selon les estimations issues des dossiers traités, des erreurs de surface pondérée sont présentes dans environ 30% des dossiers examinés. Ces erreurs sont souvent modestes en valeur absolue (quelques mètres carrés) mais se répercutent chaque année sur la taxe, et s'accumulent donc sur de longues périodes.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Une erreur permanente qui se répète chaque année</p>
                  <p className="text-muted-foreground text-sm">Contrairement à une erreur de taux (qui ne s'applique qu'une année), une erreur dans la surface pondérée est intégrée dans la matrice cadastrale et se répercute sur toutes les années suivantes — jusqu'à correction.</p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Surface pondérée vs autres mesures de surface
            </h2>
            <p className="text-muted-foreground mb-4">
              La confusion entre les différentes notions de superficie est source de nombreux malentendus. Voici les distinctions essentielles :
            </p>

            <div className="overflow-x-auto mb-6">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-muted">
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Notion</th>
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Définition</th>
                    <th className="border border-border px-4 py-2 text-left font-semibold text-foreground">Usage</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border px-4 py-2 font-medium text-foreground">Surface Carrez</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Superficie privative d'un lot de copropriété, hauteur &gt; 1,80 m, hors caves/garages/parkings</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Vente immobilière en copropriété</td>
                  </tr>
                  <tr className="bg-muted/30">
                    <td className="border border-border px-4 py-2 font-medium text-foreground">Surface habitable</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Surface de plancher construite, après déduction des murs/cloisons, hauteur &gt; 1,80 m</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Bail de location (loi ALUR)</td>
                  </tr>
                  <tr>
                    <td className="border border-border px-4 py-2 font-medium text-foreground">Surface pondérée</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Surface physique × coefficients d'usage + équivalences de confort (méthode 1970)</td>
                    <td className="border border-border px-4 py-2 text-muted-foreground">Calcul de la taxe foncière (VLC)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              L'impact d'une erreur de surface sur votre taxe
            </h2>
            <p className="text-muted-foreground mb-4">
              L'impact financier d'une erreur de surface pondérée dépend de plusieurs facteurs : l'ampleur de l'écart en m², le tarif de référence au m² de votre commune (fixé en 1970), les coefficients d'actualisation et de revalorisation appliqués depuis, ainsi que le taux global d'imposition (taux communal + intercommunal + TEOM + GEMAPI).
            </p>
            <p className="text-muted-foreground mb-4">
              À titre indicatif, dans des communes avec des taux moyens, un écart de 10 m² de surface pondérée peut représenter un surcoût annuel de <strong>50 à 200 € par an</strong> selon la localisation. Sur 5 années non prescrites, cela peut représenter un dégrèvement total de 250 à 1 000 €.
            </p>
            <p className="text-muted-foreground mb-6">
              En cas de correction de la matrice cadastrale, le dégrèvement s'applique non seulement à l'année en cours mais à <strong>toutes les années non prescrites</strong> (en général, l'année en cours et les deux années précédentes pour les taxes foncières). La correction est ensuite permanente, bénéficiant à tous les exercices fiscaux futurs sans qu'il soit nécessaire de recontester chaque année.
            </p>

            <div className="grid md:grid-cols-2 gap-4 mb-8">
              {[
                { icon: AlertTriangle, title: "~30%", desc: "des dossiers présentent des erreurs de surface" },
                { icon: CheckCircle2, title: "Permanent", desc: "la correction bénéficie à toutes les années futures" },
              ].map((item, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-4 text-center">
                  <item.icon className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment signaler une erreur de surface pondérée
            </h2>
            <p className="text-muted-foreground mb-4">
              La contestation d'une erreur de surface pondérée s'effectue par la voie de la réclamation contentieuse, prévue par l'article L.190 du Livre des Procédures Fiscales (LPF). Cette démarche est gratuite et ne nécessite pas d'avocat. Elle doit être déposée avant le 31 décembre de l'année suivant la mise en recouvrement de l'avis contesté (Art. R*. 196-2 LPF).
            </p>
            <p className="text-muted-foreground mb-4">
              Les documents utiles pour étayer une réclamation fondée sur une erreur de surface sont notamment :
            </p>
            <ul className="space-y-3 mb-6">
              {[
                "Le diagnostic de performance énergétique (DPE), qui mentionne la surface habitable et les caractéristiques du logement",
                "L'acte notarié d'acquisition, qui peut mentionner les surfaces",
                "Les plans architecturaux du bien",
                "Les photos intérieures attestant de l'état réel des pièces",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mb-6">
              <strong>Ne tentez pas de recalculer la surface pondérée seul.</strong> La méthode de calcul est complexe et implique l'application de coefficients spécifiques selon la nature de chaque local. Une erreur dans votre propre reconstitution pourrait fragiliser votre dossier. Le calcul exact nécessite une expertise technique — vérifiez gratuitement avec notre simulateur.
            </p>

            <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-8 text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">Le calcul exact nécessite une expertise technique</h3>
              <p className="text-muted-foreground mb-4">Vérifiez gratuitement avec notre simulateur — il analyse votre dossier cadastral et identifie les anomalies.</p>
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
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Comment Lire son Avis de Taxe Foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
                { title: "Délais pour Contester sa Taxe Foncière", href: "/guide/delais-contestation-taxe-fonciere" },
                { title: "Taxe Foncière sur Propriétés Bâties", href: "/guide/taxe-fonciere-proprietes-baties" },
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
