import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Percent, Leaf, ArrowRight } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

const Tarifs = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Tarifs — MaTaxeFoncière.fr"
        description="Tarification transparente : vous ne payez que si nous vous faisons économiser. 30% pour la contestation, 20% pour les exonérations."
      />
      <Header />
      <main className="pt-16">
        {/* Hero */}
        <section className="py-16 lg:py-24 bg-gradient-to-b from-background to-secondary/10">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">
              Tarification 100% transparente
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Zéro risque : vous ne payez que si nous vous faisons économiser de l'argent.
            </p>
          </div>
        </section>

        {/* Pricing Grid */}
        <section className="py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Deux modèles simples selon le type de service
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Contestation Model */}
              <Card className="border-2 border-primary/20">
                <CardHeader className="bg-primary/5">
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Percent className="w-5 h-5 text-primary" />
                    </div>
                    <span>Services de Contestation</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="text-4xl font-bold text-primary mb-2">30%</div>
                  <p className="text-muted-foreground mb-4">du montant remboursé par l'administration</p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-success" />
                      Taxe Foncière
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-success" />
                      TEOM
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-success" />
                      TH Résidence Secondaire
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-success" />
                      Taxe Logement Vacant
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Exoneration Model */}
              <Card className="border-2 border-success/20">
                <CardHeader className="bg-success/5">
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                      <Leaf className="w-5 h-5 text-success" />
                    </div>
                    <span>Services d'Exonération</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="text-4xl font-bold text-success mb-2">20%</div>
                  <p className="text-muted-foreground mb-4">de l'économie totale sur 3 ans</p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-success" />
                      Exonération Rénovation Énergétique
                    </li>
                  </ul>
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                    <strong className="text-foreground">Exemple :</strong> Si vous économisez 1 500 €/an pendant 3 ans (4 500 € total), notre commission sera de 900 €.
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Zéro risque :</strong> Vous ne payez que si nous vous faisons économiser de l'argent.
              </p>
            </div>

            <div className="mt-12 text-center">
              <Button asChild size="lg" variant="success">
                <Link to="/services">
                  Découvrir nos services
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Tarifs;
