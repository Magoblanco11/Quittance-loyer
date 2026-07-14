import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { SchemaOrg } from "@/components/SchemaOrg";
import { SEOBreadcrumb } from "@/components/SEOBreadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, Home, Ruler, Tag, MapPin, AlertCircle, Layers } from "lucide-react";

const DOMAIN = "https://www.ma-taxe-fonciere.fr";

const faqItems = [
  {
    question: "Qu'est-ce que la Valeur Locative Cadastrale ?",
    answer:
      "La Valeur Locative Cadastrale (VLC) est le loyer annuel théorique qu'un bien pourrait produire s'il était loué dans des conditions normales. Pour les locaux d'habitation, elle a été fixée lors de la révision générale de 1970 et sert de base au calcul de la taxe foncière, de la TEOM et de la taxe d'habitation sur résidences secondaires. Régime défini aux articles 1494 à 1508 et 324 O à R du CGI.",
  },
  {
    question: "Comment est calculée la Valeur Locative Cadastrale ?",
    answer:
      "Le calcul suit cinq étapes : (1) relevé de la surface réelle des pièces, (2) application des coefficients pour obtenir la surface pondérée (équivalences superficielles pour les éléments de confort), (3) sélection d'une catégorie cadastrale parmi 8 niveaux, (4) multiplication par le tarif au m² propre à la commune et à la catégorie, (5) application des coefficients d'actualisation et de revalorisation. Le résultat est la VLC retenue par l'administration, à laquelle s'applique ensuite un abattement de 50 % (Art. 1388 CGI) pour obtenir la base d'imposition.",
  },
  {
    question: "Où trouver la VLC sur mon avis de taxe foncière ?",
    answer:
      "Votre avis ne mentionne pas la VLC en tant que telle, mais sa version après abattement : la base d'imposition (aussi appelée \"revenu cadastral\" ou \"valeur locative imposable\"). Pour reconstituer la VLC brute, multipliez cette base par 2. Pour consulter le détail (surface pondérée, catégorie, tarif), demandez votre fiche d'évaluation au Centre des Impôts Fonciers.",
  },
  {
    question: "Pourquoi ma VLC est-elle si élevée ?",
    answer:
      "Plusieurs causes possibles : (1) la VLC date de 1970 et certaines évaluations ont été trop généreuses dès l'origine ; (2) la catégorie cadastrale ne reflète plus l'état réel du bien (vétusté, dégradation du quartier) ; (3) les coefficients d'actualisation annuels (votés en loi de finances) augmentent mécaniquement le montant chaque année ; (4) des éléments de confort fictifs ont pu être ajoutés ou jamais retirés. Notre simulateur identifie ces écarts.",
  },
  {
    question: "Pourquoi la VLC date-t-elle de 1970 ?",
    answer:
      "La dernière révision générale des valeurs locatives des locaux d'habitation remonte effectivement à 1970. Plusieurs tentatives de révision (notamment en 1990) ont été abandonnées pour des raisons politiques. Depuis, seul un coefficient annuel actualise mécaniquement la valeur, sans réévaluation individuelle des biens. La révision des locaux professionnels a été menée à bien en 2017 (RVL).",
  },
  {
    question: "Peut-on contester sa Valeur Locative Cadastrale ?",
    answer:
      "Oui. Le contribuable peut déposer une réclamation auprès du Service des Impôts des Particuliers en démontrant une erreur factuelle : surface pondérée surévaluée, catégorie cadastrale inadaptée, éléments de confort fictifs, coefficient de situation erroné. Le délai de réclamation court jusqu'au 31 décembre de l'année suivant la mise en recouvrement (Art. R.196-2 LPF).",
  },
  {
    question: "Quelle est la différence entre VLC brute et base d'imposition ?",
    answer:
      "La VLC brute correspond au loyer annuel théorique calculé selon la méthode 1970. La base d'imposition (ou revenu cadastral) correspond à la VLC après application d'un abattement forfaitaire de 50 % (Art. 1388 CGI). C'est cette base qui est multipliée par les taux votés par les collectivités pour obtenir le montant de la taxe foncière.",
  },
  {
    question: "La VLC est-elle la même pour la taxe foncière et la TEOM ?",
    answer:
      "Oui. La VLC et la base d'imposition après abattement servent à la fois au calcul de la taxe foncière sur les propriétés bâties (TFPB) et à celui de la TEOM. Une erreur de VLC se répercute donc simultanément sur les deux taxes — d'où l'intérêt double d'une correction.",
  },
];

export default function GuideValeurLocativeCadastrale() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        ogType="article"
        title="Valeur Locative Cadastrale : Définition, Méthode et Contestation 2026"
        description="Tout comprendre sur la Valeur Locative Cadastrale (VLC) : méthode 1970, surface pondérée, catégories, coefficients d'actualisation et de revalorisation, contestation."
      />
      <SchemaOrg
        type="Article"
        data={{
          headline: "Valeur Locative Cadastrale : Définition, Méthode et Contestation",
          datePublished: "2026-05-13",
          dateModified: "2026-06-19",
          url: `${DOMAIN}/guide/valeur-locative-cadastrale`,
          author: { "@type": "Organization", name: "MaTaxeFoncière.fr" },
        }}
      />
      <SchemaOrg
        type="BreadcrumbList"
        data={{
          items: [
            { name: "Accueil", url: DOMAIN },
            { name: "Guides", url: `${DOMAIN}/guides` },
            { name: "Valeur Locative Cadastrale", url: `${DOMAIN}/guide/valeur-locative-cadastrale` },
          ],
        }}
      />
      <SchemaOrg type="FAQPage" data={{ items: faqItems }} />
      <Header />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <SEOBreadcrumb items={[{ label: "Guides" }, { label: "Valeur Locative Cadastrale" }]} />

          <article className="prose prose-lg max-w-none">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Valeur Locative Cadastrale : Définition, Méthode et Contestation
            </h1>

            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              La <strong>Valeur Locative Cadastrale (VLC)</strong> est le socle de calcul de la taxe foncière, de la TEOM et de la taxe d'habitation sur résidences secondaires. Comprendre sa <strong>méthode de calcul</strong> est la clé pour identifier les erreurs et réduire ses impôts locaux. Régime défini aux articles 1494 à 1508 et 324 O à R du CGI.
            </p>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <Ruler className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Recalculez votre VLC gratuitement</p>
                  <p className="text-muted-foreground text-sm mb-3">
                    Notre simulateur reproduit la méthode officielle de la DGFiP pour détecter les erreurs sur votre fiche cadastrale.
                  </p>
                  <Link to="/taxe-fonciere">
                    <Button size="sm" className="gap-1">
                      Accéder au simulateur <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Qu'est-ce que la Valeur Locative Cadastrale ?
            </h2>
            <p className="text-muted-foreground mb-4">
              La Valeur Locative Cadastrale représente le <strong>loyer annuel théorique</strong> qu'un bien pourrait produire s'il était loué dans des conditions normales. Pour les locaux d'habitation, cette valeur a été fixée lors de la <strong>révision générale de 1970</strong> et n'a jamais été refondée depuis.
            </p>
            <p className="text-muted-foreground mb-6">
              Chaque année, deux coefficients viennent l'ajuster : un coefficient d'actualisation départemental (mise à jour des évaluations) et un coefficient de revalorisation national (voté en loi de finances, indexé sur l'inflation). Ces coefficients augmentent mécaniquement la VLC sans que le bien n'ait évolué.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              La méthode de calcul en 5 étapes (sans chiffres)
            </h2>
            <p className="text-muted-foreground mb-6">
              Le calcul officiel suit cinq étapes successives, prévues aux articles 324 O à 324 R du CGI. Aucun montant n'est révélé ici : ces chiffres dépendent de votre commune, de votre bien et des coefficients en vigueur. Pour les obtenir, utilisez le simulateur.
            </p>
            <div className="space-y-3 mb-8">
              {[
                { n: "1", icon: Home, title: "Surface réelle des pièces", desc: "Mesure mur à mur de chaque pièce du logement (pièces principales, dépendances, annexes)." },
                { n: "2", icon: Ruler, title: "Surface pondérée", desc: "Application des coefficients par usage et des équivalences superficielles pour les éléments de confort (sanitaires, chauffage central, etc.)." },
                { n: "3", icon: Tag, title: "Catégorie cadastrale", desc: "Classement du bien dans l'une des 8 catégories (du « grand luxe » au « très médiocre »), selon ses caractéristiques évaluées en 1970." },
                { n: "4", icon: MapPin, title: "Tarif communal au m²", desc: "Multiplication par le tarif au m² propre à la commune et à la catégorie, fixé lors de la dernière révision." },
                { n: "5", icon: Layers, title: "Coefficients annuels", desc: "Application du coefficient d'actualisation départemental puis du coefficient de revalorisation national pour obtenir la VLC retenue par l'administration." },
              ].map((s) => (
                <div key={s.n} className="flex gap-3 items-start bg-card border border-border rounded-lg p-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center flex-shrink-0">
                    {s.n}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground text-sm flex items-center gap-2">
                      <s.icon className="w-4 h-4 text-primary" />
                      {s.title}
                    </p>
                    <p className="text-muted-foreground text-sm">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground italic mb-6">
              Après ces 5 étapes, un <strong>abattement forfaitaire de 50 %</strong> (Art. 1388 CGI) est appliqué pour obtenir la base d'imposition affichée sur l'avis. Cette base est ensuite multipliée par les taux votés par la commune, l'intercommunalité et les taxes additionnelles (TEOM, GEMAPI).
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              La surface pondérée : pourquoi elle diffère de la surface habitable
            </h2>
            <p className="text-muted-foreground mb-4">
              La surface pondérée n'est pas la surface habitable au sens de la loi Carrez ni la surface utile. Elle est construite à partir de trois éléments :
            </p>
            <div className="space-y-3 mb-6">
              {[
                { icon: Home, title: "Surface réelle des pièces", desc: "Mesurée mur à mur, avec des coefficients selon l'usage (pièces principales = coefficient plein, dépendances = coefficient réduit)." },
                { icon: Tag, title: "Équivalences superficielles", desc: "Chaque élément de confort (sanitaires, chauffage central, etc.) ajoute une surface fictive. Si un équipement n'existe plus, il doit être retiré." },
                { icon: MapPin, title: "Coefficients de situation", desc: "Un coefficient général (commune) et un coefficient particulier (quartier, rue) modulent la surface selon les nuisances et l'environnement." },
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
            <Link to="/guide/surface-ponderee">
              <Button variant="outline" size="sm" className="gap-1 mb-6">
                Guide détaillé surface pondérée <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Les 8 catégories cadastrales
            </h2>
            <p className="text-muted-foreground mb-4">
              Chaque commune dispose de <strong>tarifs au m² de référence</strong> pour 8 catégories, allant du « grand luxe » (catégorie 1) au « très médiocre » (catégorie 8). La catégorie est attribuée selon l'état du bien <strong>tel qu'il était en 1970</strong> :
            </p>
            <div className="overflow-x-auto mb-6">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-foreground">Catégorie</th>
                    <th className="text-left py-2 px-3 text-foreground">Description</th>
                    <th className="text-left py-2 px-3 text-foreground">Caractéristiques</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  {[
                    ["1", "Grand luxe", "Matériaux exceptionnels, volumes très importants"],
                    ["2", "Luxe", "Très grande qualité, finitions haut de gamme"],
                    ["3", "Très confortable", "Bon standing, belles prestations"],
                    ["4", "Confortable", "Construction soignée, bon état général"],
                    ["5", "Assez confortable", "Construction correcte, confort standard"],
                    ["6", "Ordinaire", "Construction courante, confort basique"],
                    ["7", "Médiocre", "Construction ancienne, peu de confort"],
                    ["8", "Très médiocre", "État dégradé, confort minimal"],
                  ].map(([cat, desc, detail]) => (
                    <tr key={cat} className="border-b border-border/50">
                      <td className="py-2 px-3 font-medium">{cat}</td>
                      <td className="py-2 px-3">{desc}</td>
                      <td className="py-2 px-3">{detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Coefficients d'actualisation et de revalorisation
            </h2>
            <p className="text-muted-foreground mb-4">
              Deux coefficients distincts s'appliquent successivement à la valeur de 1970 :
            </p>
            <ul className="space-y-2 mb-6 text-muted-foreground list-disc list-inside">
              <li><strong>Coefficient d'actualisation</strong> : voté au niveau départemental, il met à jour la valeur locative entre deux révisions générales (Art. 1518 CGI).</li>
              <li><strong>Coefficient de revalorisation</strong> : voté chaque année en loi de finances et appliqué nationalement, il est indexé sur l'IPCH de novembre N-1 (Art. 1518 bis CGI).</li>
            </ul>
            <p className="text-muted-foreground mb-6">
              L'effet combiné de ces deux coefficients explique pourquoi la base d'imposition augmente chaque année, même si le bien et les taux communaux n'ont pas changé.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Pourquoi la VLC de 1970 pose problème
            </h2>
            <p className="text-muted-foreground mb-4">
              Depuis 1970, la France a profondément changé : quartiers entiers transformés, immeubles rénovés ou dégradés, standards de confort modernisés. Pourtant, la base de calcul reste figée, avec seulement des coefficients d'actualisation annuels.
            </p>
            <p className="text-muted-foreground mb-6">
              Résultat : un appartement rénové en 2020 peut être taxé sur la base d'un bien vétuste de 1970 si sa fiche cadastrale n'a pas été mise à jour. À l'inverse, un bien dont la catégorie a été surévaluée en 1970 continue de payer trop cher, année après année. Les écarts entre la VLC théorique et la valeur de marché peuvent être considérables, parfois en faveur du contribuable, parfois en sa défaveur.
            </p>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
              Comment contester votre VLC
            </h2>
            <p className="text-muted-foreground mb-4">
              Si vous estimez que votre Valeur Locative Cadastrale est trop élevée, vous pouvez demander une <strong>révision de votre fiche d'évaluation</strong>. Les motifs les plus courants :
            </p>
            <ul className="space-y-2 mb-6 text-muted-foreground list-disc list-inside">
              <li>Surface pondérée surévaluée (pièces comptées en trop, mauvais coefficients)</li>
              <li>Catégorie cadastrale trop élevée par rapport à l'état réel du bien</li>
              <li>Éléments de confort comptabilisés alors qu'ils n'existent pas ou plus</li>
              <li>Coefficient de situation ne tenant pas compte de nuisances réelles</li>
            </ul>
            <p className="text-muted-foreground mb-6">
              La réclamation doit être déposée au Service des Impôts des Particuliers du lieu du bien avant le <strong>31 décembre de l'année suivant la mise en recouvrement</strong> (Art. R.196-2 LPF). Détails dans notre <Link to="/guide/contester-taxe-fonciere" className="text-primary underline">guide de contestation</Link>.
            </p>

            <div className="bg-warning/5 border border-warning/30 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-warning mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-2">Effet démultiplicateur</p>
                  <p className="text-muted-foreground text-sm">
                    Une correction de VLC bénéficie simultanément à la taxe foncière et à la TEOM, et s'applique pour toutes les années futures. Si l'erreur existe depuis plusieurs années, vous pouvez obtenir un remboursement rétroactif dans la limite du délai de réclamation.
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
              <h3 className="text-2xl font-bold text-foreground mb-3">Votre VLC est-elle correcte ?</h3>
              <p className="text-muted-foreground mb-4">Notre simulateur reproduit la méthode officielle DGFiP et détecte les erreurs en 5 minutes.</p>
              <Link to="/taxe-fonciere">
                <Button size="lg" className="gap-2">
                  Vérifier ma VLC gratuitement <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">Articles connexes</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: "Comment Contester sa Taxe Foncière", href: "/guide/contester-taxe-fonciere" },
                { title: "Comment est Calculée la Taxe Foncière ?", href: "/guide/calcul-taxe-fonciere" },
                { title: "Surface Pondérée : Définition et Rôle", href: "/guide/surface-ponderee" },
                { title: "Exonérations de Taxe Foncière", href: "/guide/exoneration-taxe-fonciere" },
                { title: "Dégrèvement de Taxe Foncière", href: "/guide/degrevement-taxe-fonciere" },
                { title: "Comment Lire son Avis de Taxe Foncière", href: "/guide/comment-lire-avis-taxe-fonciere" },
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
