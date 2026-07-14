import * as React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface VisualOption {
  value: string;
  icon: LucideIcon;
  label: string;
  description: string;
}

interface VisualOptionSelectorProps {
  options: VisualOption[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  tooltip?: {
    title: string;
    content: React.ReactNode;
  };
  columns?: 2 | 3 | 5;
  className?: string;
}

export function VisualOptionSelector({
  options,
  value,
  onChange,
  label,
  tooltip,
  columns = 5,
  className,
}: VisualOptionSelectorProps) {
  const gridCols = {
    2: "grid-cols-2",
    3: "grid-cols-2 sm:grid-cols-3",
    5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Label avec tooltip */}
      <div className="flex items-center gap-2">
        <Label className="text-base font-semibold">{label}</Label>
        {tooltip && (
          <InfoTooltip>
            <p className="font-semibold mb-1">{tooltip.title}</p>
            {tooltip.content}
          </InfoTooltip>
        )}
      </div>

      {/* Grille de cartes sélectionnables */}
      {/* Générer un identifiant unique basé sur le label */}
      {(() => {
        const selectorId = label.toLowerCase().replace(/[^a-z0-9]/g, '-');
        return (
          <RadioGroup
            value={value}
            onValueChange={onChange}
            className={cn("grid gap-3", gridCols[columns])}
          >
            {options.map((option) => {
              const Icon = option.icon;
              const isSelected = value === option.value;
              const optionId = `${selectorId}-option-${option.value}`;

              return (
                <div key={option.value} className="relative">
                  <RadioGroupItem
                    value={option.value}
                    id={optionId}
                    className="sr-only"
                  />
                  <Label
                    htmlFor={optionId}
                    className="cursor-pointer block"
                  >
                <Card
                  className={cn(
                    "p-4 h-full transition-all duration-200 hover:shadow-md",
                    "flex flex-col items-center text-center gap-2",
                    isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary ring-offset-2"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  {/* Icône */}
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Titre */}
                  <span
                    className={cn(
                      "font-medium text-sm",
                      isSelected ? "text-primary" : "text-foreground"
                    )}
                  >
                    {option.label}
                  </span>

                  {/* Description */}
                  <span className="text-xs text-muted-foreground sm:line-clamp-2">
                    {option.description}
                  </span>

                  {/* Indicateur de sélection */}
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full border-2 mt-1 flex items-center justify-center",
                      isSelected
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/30"
                    )}
                  >
                    {isSelected && (
                      <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                    )}
                  </div>
                </Card>
              </Label>
            </div>
              );
            })}
          </RadioGroup>
        );
      })()}
    </div>
  );
}

// Configurations prédéfinies pour les 3 coefficients VLC

import { 
  Sparkles, 
  ThumbsUp, 
  Home, 
  Wrench, 
  AlertTriangle,
  Crown,
  TreePine,
  Building,
  CircleAlert,
  Ban,
  Sun,
  ArrowUp,
  Minus,
  ArrowDown,
  XCircle
} from "lucide-react";

export const ETAT_ENTRETIEN_OPTIONS: VisualOption[] = [
  {
    value: "excellent",
    icon: Sparkles,
    label: "Comme neuf",
    description: "Rénové intégralement il y a moins de 5 ans ou construction neuve",
  },
  {
    value: "bon",
    icon: ThumbsUp,
    label: "Bien entretenu",
    description: "Peintures récentes, équipements fonctionnels, toiture en bon état",
  },
  {
    value: "assez_bon",
    icon: Home,
    label: "État normal",
    description: "Quelques traces d'usure, cuisine ou salle de bain d'origine",
  },
  {
    value: "passable",
    icon: Wrench,
    label: "À rénover",
    description: "Peintures défraîchies, fenêtres anciennes, chauffage vieillissant",
  },
  {
    value: "mediocre",
    icon: AlertTriangle,
    label: "Gros travaux",
    description: "Humidité, fissures, installations électriques ou sanitaires vétustes",
  },
];

export const SITUATION_GENERALE_OPTIONS: VisualOption[] = [
  {
    value: "tres_bonne",
    icon: Crown,
    label: "Quartier très prisé",
    description: "Centre-ville prisé, commerces à pied, transports < 5 min",
  },
  {
    value: "bonne",
    icon: TreePine,
    label: "Environnement agréable",
    description: "Quartier résidentiel calme, commodités à proximité",
  },
  {
    value: "normale",
    icon: Building,
    label: "Standard",
    description: "Ni particulièrement avantageux, ni désavantageux",
  },
  {
    value: "mediocre",
    icon: CircleAlert,
    label: "Peu attractif",
    description: "Éloigné des commodités, peu de transports en commun",
  },
  {
    value: "mauvaise",
    icon: Ban,
    label: "Nuisances",
    description: "Proximité autoroute, voie ferrée, zone industrielle",
  },
];

export const SITUATION_PARTICULIERE_OPTIONS: VisualOption[] = [
  {
    value: "tres_favorable",
    icon: Sun,
    label: "Atouts majeurs",
    description: "Vue dégagée exceptionnelle, terrasse spacieuse, jardin arboré",
  },
  {
    value: "favorable",
    icon: ArrowUp,
    label: "Avantages",
    description: "Bonne luminosité, exposition sud ou ouest, calme",
  },
  {
    value: "normale",
    icon: Minus,
    label: "Sans particularité",
    description: "Aucun avantage ni inconvénient notable",
  },
  {
    value: "defavorable",
    icon: ArrowDown,
    label: "Inconvénients",
    description: "Vis-à-vis proche, peu lumineux, bruit de voisinage",
  },
  {
    value: "tres_defavorable",
    icon: XCircle,
    label: "Contraintes fortes",
    description: "Servitude de passage, bruit constant, inondation récurrente",
  },
];
