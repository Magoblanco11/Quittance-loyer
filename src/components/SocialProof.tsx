import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Home, Landmark, ShieldCheck, FileCheck2, BadgeEuro } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Preuve sociale honnête : compteur réel (get-stats-public) + cas types
 * explicitement présentés comme illustratifs.
 *
 * Remplace l'ancien carrousel de témoignages nominatifs codés en dur
 * (avec schema.org Review associé) : des avis fictifs constituent une
 * pratique commerciale trompeuse (Art. L.121-2 s. Code de la consommation)
 * — aucun contenu présenté comme un avis client ne doit être publié sans
 * client réel et consentement écrit.
 */

// Seuil en dessous duquel le compteur chiffré n'est pas affiché.
const MIN_COUNT_TO_DISPLAY = 100;

const casTypes = [
  {
    icon: Building2,
    titre: "Appartement en copropriété",
    erreur: "Catégorie cadastrale surévaluée",
    detail:
      "Un appartement classé en catégorie 4 alors que son état en 1970 relevait de la catégorie 5 : la surface pondérée — et donc la taxe — est mécaniquement gonflée, année après année.",
    ordre: "Jusqu'à plusieurs centaines d'euros par an selon la commune",
  },
  {
    icon: Home,
    titre: "Maison individuelle avec dépendances",
    erreur: "Surface pondérée erronée",
    detail:
      "Garage compté comme surface principale, cave ou grenier affectés de mauvais coefficients : les erreurs de pondération sont la première source de surtaxe sur les maisons.",
    ordre: "L'écart croît avec le taux communal (jusqu'à 60% dans certaines communes)",
  },
  {
    icon: Landmark,
    titre: "Bien ancien rénové",
    erreur: "Éléments de confort fictifs",
    detail:
      "Baignoire, chauffage central ou WC comptabilisés alors qu'ils n'existaient pas en 1970 : chaque équivalence superficielle indue alourdit la base d'imposition.",
    ordre: "Contestable pour l'année en cours et l'année précédente",
  },
];

const garanties = [
  {
    icon: BadgeEuro,
    titre: "Payez uniquement au succès",
    detail: "Analyse gratuite. Notre commission n'est due qu'en cas de dégrèvement obtenu.",
  },
  {
    icon: FileCheck2,
    titre: "Méthode officielle DGFiP",
    detail: "Recalcul selon les règles du CGI (Art. 324 O à R) et taux réels de votre commune.",
  },
  {
    icon: ShieldCheck,
    titre: "Procédure encadrée par la loi",
    detail: "Réclamation contentieuse transmise au SIP compétent (Art. L.190 LPF), sous mandat signé.",
  },
];

export const SocialProof = () => {
  const { data: stats } = useQuery({
    queryKey: ["stats-public"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("get-stats-public");
      if (error) throw error;
      return data as { dossiersCount: number };
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const showCounter = (stats?.dossiersCount ?? 0) >= MIN_COUNT_TO_DISPLAY;

  return (
    <section className="py-16 lg:py-24 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Les erreurs que nous détectons
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {showCounter ? (
              <>
                Déjà <strong className="text-foreground">{stats!.dossiersCount.toLocaleString("fr-FR")} analyses</strong> réalisées
                sur les 101 départements. Voici les trois erreurs cadastrales les plus fréquentes.
              </>
            ) : (
              <>Les bases cadastrales datent de 1970 et n'ont jamais été révisées. Voici les trois erreurs les plus fréquentes sur les avis de taxe foncière.</>
            )}
          </p>
        </div>

        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6 mb-4">
          {casTypes.map((cas) => (
            <Card key={cas.titre} className="bg-card border-none shadow-elegant">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <cas.icon className="w-6 h-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{cas.titre}</h3>
                  <p className="text-sm font-medium text-primary mt-1">{cas.erreur}</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{cas.detail}</p>
                <p className="text-sm font-medium text-success">{cas.ordre}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center max-w-3xl mx-auto mb-12">
          Situations types présentées à titre illustratif — l'existence et l'ampleur d'une erreur ne peuvent être
          établies que par le recalcul complet de votre base cadastrale.
        </p>

        <div className="max-w-4xl mx-auto grid sm:grid-cols-3 gap-4">
          {garanties.map((g) => (
            <div key={g.titre} className="flex flex-col items-center text-center gap-2 p-5 rounded-xl border border-border bg-card">
              <g.icon className="w-7 h-7 text-success" aria-hidden="true" />
              <p className="font-semibold text-foreground text-sm">{g.titre}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{g.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
