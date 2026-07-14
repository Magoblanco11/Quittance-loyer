/**
 * Composant affichant le détail complet du TaxRisk Score
 * Inclut recommandations et arguments de contestation
 */

import { ChevronDown, ChevronUp, Lightbulb, Scale, FileText, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { TaxRiskScore, DimensionScore, FacteurRisque } from "@/lib/taxRiskTypes";

interface TaxRiskScoreBreakdownProps {
  score: TaxRiskScore;
}

export function TaxRiskScoreBreakdown({ score }: TaxRiskScoreBreakdownProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="space-y-4">
      {/* Détail par dimension */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Analyse détaillée par dimension
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="w-full">
            <DimensionAccordion
              title="Valeur Locative Cadastrale (VLC)"
              dimension={score.dimensions.vlc}
              icon="📊"
            />
            <DimensionAccordion
              title="Diagnostic Performance Énergétique"
              dimension={score.dimensions.dpe}
              icon="🏠"
            />
            <DimensionAccordion
              title="Patterns historiques"
              dimension={score.dimensions.patterns}
              icon="📈"
            />
            <DimensionAccordion
              title="Contexte marché"
              dimension={score.dimensions.marche}
              icon="💰"
            />
          </Accordion>
        </CardContent>
      </Card>

      {/* Recommandations */}
      {score.recommandations.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Recommandations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {score.recommandations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <span className="text-primary font-medium">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Arguments de contestation */}
      {score.argumentsContestation.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Scale className="h-4 w-4 text-blue-500" />
              Arguments juridiques
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
              <div className="space-y-3">
                {score.argumentsContestation.slice(0, 2).map((arg, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-muted/50 border-l-4 border-primary text-sm"
                  >
                    <p>{arg}</p>
                  </div>
                ))}
              </div>

              {score.argumentsContestation.length > 2 && (
                <>
                  <CollapsibleContent>
                    <div className="space-y-3 mt-3">
                      {score.argumentsContestation.slice(2).map((arg, idx) => (
                        <div
                          key={idx + 2}
                          className="p-3 rounded-lg bg-muted/50 border-l-4 border-primary text-sm"
                        >
                          <p>{arg}</p>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="mt-2 w-full">
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4 mr-1" />
                          Voir moins
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4 mr-1" />
                          Voir {score.argumentsContestation.length - 2} arguments supplémentaires
                        </>
                      )}
                    </Button>
                  </CollapsibleTrigger>
                </>
              )}
            </Collapsible>
          </CardContent>
        </Card>
      )}

      {/* Métadonnées */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
        <span className="flex items-center gap-1">
          <FileText className="h-3 w-3" />
          Version {score.version}
        </span>
        <span>
          Calculé le {new Date(score.calculatedAt).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}

// Composant accordion pour chaque dimension
function DimensionAccordion({
  title,
  dimension,
  icon,
}: {
  title: string;
  dimension: DimensionScore;
  icon: string;
}) {
  return (
    <AccordionItem value={title}>
      <AccordionTrigger className="hover:no-underline">
        <div className="flex items-center justify-between w-full pr-4">
          <div className="flex items-center gap-2">
            <span>{icon}</span>
            <span className="font-medium">{title}</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className={`${
                dimension.pourcentage >= 70
                  ? "bg-red-100 text-red-800"
                  : dimension.pourcentage >= 40
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {dimension.score}/{dimension.maxScore} pts
            </Badge>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-3 pt-2">
          {/* Détails textuels */}
          {dimension.details.length > 0 && (
            <ul className="space-y-1 text-sm text-muted-foreground">
              {dimension.details.map((detail, idx) => (
                <li key={idx}>• {detail}</li>
              ))}
            </ul>
          )}

          {/* Facteurs de risque */}
          {dimension.facteurs.length > 0 && (
            <div className="space-y-2">
              {dimension.facteurs.map((facteur, idx) => (
                <FacteurCard key={idx} facteur={facteur} />
              ))}
            </div>
          )}

          {dimension.facteurs.length === 0 && dimension.details.length === 0 && (
            <p className="text-sm text-muted-foreground italic">
              Aucune anomalie détectée sur cette dimension
            </p>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

// Composant carte pour un facteur de risque
function FacteurCard({ facteur }: { facteur: FacteurRisque }) {
  const graviteConfig = {
    danger: {
      bg: "bg-red-50 border-red-200",
      badge: "bg-red-100 text-red-800",
      label: "Critique",
    },
    warning: {
      bg: "bg-amber-50 border-amber-200",
      badge: "bg-amber-100 text-amber-800",
      label: "Attention",
    },
    info: {
      bg: "bg-blue-50 border-blue-200",
      badge: "bg-blue-100 text-blue-800",
      label: "Info",
    },
  };

  const config = graviteConfig[facteur.gravite];

  return (
    <div className={`p-3 rounded-lg border ${config.bg}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm">{facteur.nom}</span>
            <Badge variant="outline" className={`text-xs ${config.badge}`}>
              +{facteur.contribution.toFixed(1)} pts
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{facteur.explication}</p>
          {facteur.reference && (
            <p className="text-xs text-primary/70 mt-1 italic">{facteur.reference}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaxRiskScoreBreakdown;
