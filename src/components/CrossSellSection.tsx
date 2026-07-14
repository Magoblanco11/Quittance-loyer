import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Zap, Building2 } from "lucide-react";

interface CrossSellSectionProps {
  formData: {
    address: string;
    postalCode: string;
    city: string;
    taxe_fonciere_actuelle: string;
    propertyType: string;
  };
  validatedAddress: any;
  vlcActualisee: number;
  dpeClasse: string;
  isSurpaiement: boolean;
}

export function CrossSellSection({
  formData,
  validatedAddress,
  vlcActualisee,
  dpeClasse,
  isSurpaiement,
}: CrossSellSectionProps) {
  const navigate = useNavigate();

  const handleCrossSell = (destination: string) => {
    sessionStorage.setItem(
      "vlc_crosssell_prefill",
      JSON.stringify({
        address: validatedAddress,
        taxe_fonciere_actuelle: formData.taxe_fonciere_actuelle,
        vlcActualisee,
        dpeClasse,
        propertyType: formData.propertyType,
      })
    );
    navigate(destination);
  };

  const badDpe = ["D", "E", "F", "G"].includes(dpeClasse.toUpperCase());

  return (
    <div className={`mt-6 rounded-xl p-5 overflow-hidden ${isSurpaiement ? "border bg-muted/30" : "border-2 border-primary/20 bg-primary/5"}`}>
      <p className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wide">
        {isSurpaiement
          ? "En attendant, d'autres points à vérifier"
          : "D'autres vérifications sur ce bien"}
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* TEOM */}
        <div className="flex flex-col gap-2 rounded-lg border bg-background p-4">
          <div className="flex items-start justify-between gap-2">
            <Trash2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <Badge variant="secondary" className="text-xs">Inclus dans votre TF</Badge>
          </div>
          <p className="font-semibold text-sm leading-tight">Taxe ordures ménagères (TEOM)</p>
          <p className="text-xs text-muted-foreground leading-relaxed flex-1">
            Peut représenter jusqu'à 15&nbsp;% de votre taxe foncière. Son taux varie selon les communes — et il est parfois contestable.
          </p>
          <Button size="sm" variant="outline" className="mt-auto w-full" onClick={() => handleCrossSell("/teom")}>
            Vérifier ma TEOM →
          </Button>
        </div>

        {/* Exonération rénovation */}
        <div className="flex flex-col gap-2 rounded-lg border bg-background p-4">
          <div className="flex items-start justify-between gap-2">
            <Zap className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
            {badDpe ? (
              <Badge className="text-xs bg-amber-100 text-amber-800 border-amber-200">Potentiellement éligible</Badge>
            ) : (
              <Badge variant="secondary" className="text-xs">À vérifier</Badge>
            )}
          </div>
          <p className="font-semibold text-sm leading-tight">Exonération travaux énergétiques</p>
          <p className="text-xs text-muted-foreground leading-relaxed flex-1">
            Isolation, pompe à chaleur, fenêtres… Certains travaux ouvrent droit à une réduction de taxe foncière (Art. 1383-0 B CGI).
          </p>
          <Button size="sm" variant="outline" className="mt-auto w-full" onClick={() => handleCrossSell("/exoneration-renovation")}>
            Vérifier mon éligibilité →
          </Button>
        </div>

        {/* TH résidence secondaire */}
        <div className="flex flex-col gap-2 rounded-lg border bg-background p-4">
          <div className="flex items-start justify-between gap-2">
            <Building2 className="w-5 h-5 text-slate-500 mt-0.5 shrink-0" />
            <Badge variant="secondary" className="text-xs">Autre bien</Badge>
          </div>
          <p className="font-semibold text-sm leading-tight">Taxe d'habitation résidence secondaire</p>
          <p className="text-xs text-muted-foreground leading-relaxed flex-1">
            Vous êtes propriétaire d'une résidence secondaire&nbsp;? Vérifiez si vous payez trop.
          </p>
          <Button size="sm" variant="outline" className="mt-auto w-full" onClick={() => handleCrossSell("/taxe-habitation-secondaire")}>
            Analyser ma résidence secondaire →
          </Button>
        </div>
      </div>
    </div>
  );
}
