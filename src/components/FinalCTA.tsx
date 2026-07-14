import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, Shield, TrendingDown, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const FinalCTA = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-primary/5 via-background to-success/5">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 bg-destructive/10 border border-destructive/20 rounded-full px-5 py-2 text-destructive text-sm font-semibold">
            <TrendingDown className="w-4 h-4" />
            Chaque année sans contester = des centaines d'euros offerts à l'État
          </div>

          <h2 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight">
            Ne laissez plus l'administration{" "}
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              vous surfacturer
            </span>
          </h2>

          <p className="text-xl text-muted-foreground leading-relaxed">
            5 minutes d'action aujourd'hui peuvent valoir{" "}
            <span className="font-bold text-foreground">plusieurs milliers d'euros sur 10 ans.</span>
            {" "}Une seule contestation protège votre bien pour toute la période — sans rien à renouveler.
          </p>



          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              variant="success"
              size="lg"
              className="text-lg font-semibold py-6 px-10 shadow-elegant hover:shadow-glow transition-all gap-2"
              onClick={() => navigate("/taxe-fonciere")}>

              Commencer mon analyse gratuite
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-success" />
              0 € si aucune économie détectée
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-success" />
              Conforme RGPD
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-success" />
              5 minutes
            </div>
          </div>
        </div>
      </div>
    </section>);

};