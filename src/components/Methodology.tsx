import { BookOpen, Database, Calculator, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const Methodology = () => {
  const methodologyPoints = [
    {
      icon: BookOpen,
      title: "Sources officielles",
      description:
        "BOFiP (Bulletin Officiel des Finances Publiques), Code Général des Impôts Article 1498.",
    },
    {
      icon: MapPin,
      title: "101 départements couverts",
      description:
        "Coefficients d'actualisation départementaux à jour (Tableau 230 BOFiP).",
    },
    {
      icon: Calculator,
      title: "Coefficients 2026",
      description:
        "Coefficients de revalorisation annuels votés en Loi de Finances, appliqués automatiquement.",
    },
    {
      icon: Database,
      title: "Données ADEME/BDNB",
      description:
        "Intégration des données énergétiques officielles pour enrichir l'analyse.",
    },
  ];

  return (
    <section className="py-16 lg:py-24 bg-secondary/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Une méthodologie 100% conforme DGFIP
            </h2>
            <p className="text-muted-foreground mb-6">
              Notre algorithme applique exactement la même méthode de calcul que 
              l'administration fiscale. Nous utilisons les sources officielles pour 
              recalculer votre Valeur Locative Cadastrale 1970.
            </p>
            <div className="bg-card p-4 rounded-lg border border-border/50">
              <p className="text-sm text-muted-foreground italic">
                "La valeur locative cadastrale est déterminée selon les règles 
                définies aux articles 1494 à 1508 du Code Général des Impôts."
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                — Article 1498 CGI
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {methodologyPoints.map((point, index) => (
              <Card
                key={index}
                className="bg-card border-border/50 hover:shadow-elegant transition-all"
              >
                <CardContent className="p-5">
                  <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center mb-3">
                    <point.icon className="w-5 h-5 text-success" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1 text-sm">
                    {point.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {point.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
