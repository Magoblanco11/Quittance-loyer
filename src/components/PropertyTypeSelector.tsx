import { Card, CardContent } from "@/components/ui/card";
import { Home, Building2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export const PropertyTypeSelector = () => {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
              Quel type de bien analysez-vous&nbsp;?
            </h2>
            <p className="text-muted-foreground">
              Démarrez votre analyse en 1 clic — la méthode de calcul s'adapte à votre bien.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <Link
              to="/taxe-fonciere?type=habitation"
              className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
              aria-label="Analyser un local d'habitation"
            >
              <Card className="h-full cursor-pointer hover:shadow-glow hover:border-primary/50 transition-all duration-300">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-14 h-14 shrink-0 bg-primary/10 rounded-2xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Home className="w-7 h-7 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-card-foreground">
                      Locaux d'habitation
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Maison ou appartement
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </CardContent>
              </Card>
            </Link>

            <Link
              to="/taxe-fonciere?type=professionnel"
              className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl"
              aria-label="Analyser un local professionnel"
            >
              <Card className="h-full cursor-pointer hover:shadow-glow hover:border-accent/50 transition-all duration-300">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-14 h-14 shrink-0 bg-accent/10 rounded-2xl flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                    <Building2 className="w-7 h-7 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-card-foreground">
                      Locaux professionnels
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Commerce, bureau ou local industriel
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-accent opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
