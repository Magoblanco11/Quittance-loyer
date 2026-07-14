import { Check, X, Sparkles, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const Pricing = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Tarification 100% transparente
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Zéro risque : vous ne payez que si nous vous faisons économiser de l'argent.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Card className="bg-card border-2 border-primary/20 shadow-elegant overflow-hidden">
            <CardHeader className="bg-gradient-primary text-primary-foreground text-center py-8">
              <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1 text-sm font-medium mb-4 mx-auto">
                <Sparkles className="w-4 h-4" />
                Offre unique
              </div>
              <CardTitle className="text-3xl font-bold">
                Commission sur succès uniquement
              </CardTitle>
              <p className="text-primary-foreground/80 mt-2">
                30% TTC du montant récupéré
              </p>
            </CardHeader>

            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Check className="w-5 h-5 text-success" />
                    Ce qui est inclus
                  </h3>
                  <ul className="space-y-3">
                    {[
                      "Analyse complète de votre taxe foncière",
                      "Recalcul VLC 1970 selon méthodologie officielle",
                      "Rapport détaillé avec justifications légales",
                      "Accompagnement jusqu'à la décision finale",
                      "Génération des documents de contestation",
                    ].map((item, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <X className="w-5 h-5 text-destructive" />
                    Ce que vous ne payez PAS
                  </h3>
                  <ul className="space-y-3">
                    {[
                      "Aucun frais d'inscription",
                      "Aucun frais d'analyse initiale",
                      "Aucun frais si pas d'économie détectée",
                      "Aucun frais caché",
                    ].map((item, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <X className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 p-4 bg-muted/50 rounded-lg space-y-2">
                <p className="text-sm text-muted-foreground text-center">
                  <strong className="text-foreground">Exemple :</strong> Si nous vous faisons récupérer{" "}
                  <strong className="text-foreground">2 000 € par an</strong>, notre commission est de{" "}
                  <strong className="text-foreground">600 € TTC — prélevée une seule fois</strong>.
                </p>
                <p className="text-sm text-center font-medium text-foreground">
                  Sur 5 ans : <span className="text-success">9 400 € nets</span>
                  {" · "}Sur 10 ans : <span className="text-success font-bold">19 400 € nets</span>
                </p>
                <p className="text-xs text-muted-foreground text-center">
                  La contestation est permanente — vous n'avez rien d'autre à faire.
                </p>
              </div>

              <div className="mt-8 text-center">
                <Button
                  variant="success"
                  size="lg"
                  className="text-lg font-semibold py-6 px-8 gap-2"
                  onClick={() => navigate("/taxe-fonciere")}
                >
                  Vérifier ma taxe
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Comparatif : Un avocat fiscaliste facture généralement entre 500 € et 2 000 € 
              pour une contestation, sans garantie de résultat.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
