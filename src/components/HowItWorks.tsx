import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Search, FileText, Euro, ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  {
    icon: Upload,
    title: "1. Remplissez le formulaire",
    description: "Renseignez les caractéristiques de votre bien pour le calcul",
    duration: "2 min",
    color: "text-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-950/20"
  },
  {
    icon: Search,
    title: "2. Analyse automatique",
    description: "Notre algorithme compare votre taxation avec les données officielles (DVF, DPE, INSEE...).",
    duration: "Instantané",
    color: "text-purple-600",
    bgColor: "bg-purple-50 dark:bg-purple-950/20"
  },
  {
    icon: FileText,
    title: "3. Rapport détaillé",
    description: "Recevez un rapport complet avec l'écart identifié et le potentiel d'économie.",
    duration: "24h",
    color: "text-orange-600",
    bgColor: "bg-orange-50 dark:bg-orange-950/20"
  },
  {
    icon: Euro,
    title: "4. Remboursement",
    description: "Nous constituons votre dossier et le transmettons directement à votre Service des Impôts (SIP) en votre nom, via le mandat signé. Aucun accès à votre espace impots.gouv.fr n'est requis. Paiement uniquement si succès.",
    duration: "2-6 mois",
    color: "text-success",
    bgColor: "bg-success-light"
  }
];

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Comment ça marche ?
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Un processus 100% automatisé pour vérifier votre taxe foncière 
            et obtenir un remboursement si vous êtes sur-taxé.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 relative">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={index} className="relative flex">
                <Card 
                  className="relative overflow-hidden border-none shadow-elegant hover:shadow-glow transition-all duration-300 hover:-translate-y-1 bg-card/50 backdrop-blur-sm flex-1"
                >
                  <CardContent className="p-6">
                    {/* Duration badge */}
                    <div className="absolute top-4 right-4">
                      <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
                        {step.duration}
                      </span>
                    </div>

                    <div className={`w-14 h-14 rounded-xl ${step.bgColor} ${step.color} flex items-center justify-center mb-5`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    
                    <h3 className="text-lg font-semibold mb-3 text-card-foreground pr-16">
                      {step.title}
                    </h3>
                    
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>

                {/* Arrow connector for desktop */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:flex items-center justify-center w-8 -mr-4 z-10">
                    <ArrowRight className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Réassurance technique : aucun accès impots.gouv.fr requis */}
        <div className="mt-10 flex items-start justify-center gap-2 text-sm text-muted-foreground max-w-3xl mx-auto px-4">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <p className="text-center">
            Vous n'avez rien à faire sur impots.gouv.fr — la transmission au SIP s'effectue par courrier et email officiels sur la base de votre mandat (Art. 1984 et s. du Code civil).
          </p>
        </div>

        {/* CTA Button */}
        <div className="text-center mt-8">
          <Button asChild variant="success" size="lg" className="text-lg px-8">
            <Link to="/taxe-fonciere">
              Vérifier ma taxe
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};
