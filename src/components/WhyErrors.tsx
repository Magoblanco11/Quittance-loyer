import { AlertTriangle, Calendar, Ruler, Home, Thermometer } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const WhyErrors = () => {
  const errorReasons = [
    {
      icon: Calendar,
      title: "Évaluation datant de 1970",
      description:
        "Les valeurs locatives cadastrales n'ont jamais été révisées depuis leur création, créant des incohérences majeures.",
    },
    {
      icon: Ruler,
      title: "Erreurs de surface",
      description:
        "La surface pondérée déclarée peut différer de la réalité, impactant directement le montant de votre taxe.",
    },
    {
      icon: Home,
      title: "Mauvaise catégorie cadastrale",
      description:
        "Votre bien peut être classé dans une catégorie supérieure à son standing réel (8 catégories existantes).",
    },
    {
      icon: Thermometer,
      title: "Éléments de confort mal comptés",
      description:
        "Baignoires, WC, chauffage... chaque équivalence superficielle doit être correctement calculée.",
    },
  ];

  return (
    <section className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-warning/10 border border-warning/20 rounded-full px-4 py-2 text-warning text-sm font-semibold mb-4">
            <AlertTriangle className="w-4 h-4" />
            Pourquoi des erreurs existent
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
            Les causes fréquentes d'une taxe foncière trop élevée
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {errorReasons.map((reason, index) => (
            <Card
              key={index}
              className="bg-card border-border/50 hover:shadow-elegant transition-all"
            >
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <reason.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  {reason.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {reason.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          Sources : UFC-Que Choisir, Cour des comptes, associations de contribuables
        </p>
      </div>
    </section>
  );
};
