/**
 * Composant d'affichage du TaxRisk Score avec jauge circulaire
 */

import { useMemo } from "react";
import { AlertTriangle, CheckCircle, AlertCircle, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { TaxRiskScore } from "@/lib/taxRiskTypes";

interface TaxRiskScoreDisplayProps {
  score: TaxRiskScore;
  showDetails?: boolean;
  compact?: boolean;
}

export function TaxRiskScoreDisplay({
  score,
  showDetails = true,
  compact = false,
}: TaxRiskScoreDisplayProps) {
  // Couleurs selon le niveau
  const colorConfig = useMemo(() => {
    switch (score.niveau) {
      case "faible":
        return {
          bg: "bg-emerald-500",
          text: "text-emerald-500",
          fill: "stroke-emerald-500",
          badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
          icon: CheckCircle,
        };
      case "modéré":
        return {
          bg: "bg-amber-500",
          text: "text-amber-500",
          fill: "stroke-amber-500",
          badge: "bg-amber-100 text-amber-800 border-amber-200",
          icon: AlertCircle,
        };
      case "élevé":
        return {
          bg: "bg-orange-500",
          text: "text-orange-500",
          fill: "stroke-orange-500",
          badge: "bg-orange-100 text-orange-800 border-orange-200",
          icon: AlertTriangle,
        };
      case "critique":
        return {
          bg: "bg-red-500",
          text: "text-red-500",
          fill: "stroke-red-500",
          badge: "bg-red-100 text-red-800 border-red-200",
          icon: XCircle,
        };
    }
  }, [score.niveau]);

  const Icon = colorConfig.icon;

  // Calcul du cercle SVG
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score.score / 100) * circumference;

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
        <div className="relative w-14 h-14">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-muted/20"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 40}
              strokeDashoffset={2 * Math.PI * 40 - (score.score / 100) * 2 * Math.PI * 40}
              className={colorConfig.fill}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-lg font-bold ${colorConfig.text}`}>{score.score}</span>
          </div>
        </div>
        <div>
          <p className="font-medium">TaxRisk Score</p>
          <Badge variant="outline" className={colorConfig.badge}>
            {score.niveau.charAt(0).toUpperCase() + score.niveau.slice(1)}
          </Badge>
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Icon className={`h-5 w-5 ${colorConfig.text}`} />
              TaxRisk Score
            </CardTitle>
            <CardDescription>
              Évaluation du risque de surpaiement fiscal
            </CardDescription>
          </div>
          <Badge variant="outline" className={`text-sm ${colorConfig.badge}`}>
            Risque {score.niveau}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Jauge circulaire principale */}
        <div className="flex flex-col items-center">
          <div className="relative w-48 h-48">
            <svg className="w-48 h-48 -rotate-90" viewBox="0 0 200 200">
              {/* Cercle de fond */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-muted/20"
              />
              {/* Cercle de progression */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className={`${colorConfig.fill} transition-all duration-1000 ease-out`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-5xl font-bold ${colorConfig.text}`}>
                {score.score}
              </span>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
          </div>

          {/* Indicateurs clés */}
          <div className="grid grid-cols-3 gap-4 w-full mt-4">
            <div className="text-center p-2 rounded-lg bg-muted/50">
              <p className="text-2xl font-semibold text-primary">
                {score.indicateurs.ecartVLCPourcentage}%
              </p>
              <p className="text-xs text-muted-foreground">Écart VLC</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
              <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                {(score.indicateurs.economiePotentielle * 10).toLocaleString('fr-FR')} €
              </p>
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-500">Sur 10 ans</p>
              <p className="text-[10px] text-muted-foreground">{score.indicateurs.economiePotentielle} €/an</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-muted/50">
              <p className="text-2xl font-semibold text-blue-600">
                {score.indicateurs.probabiliteSucces}%
              </p>
              <p className="text-xs text-muted-foreground">Succès estimé</p>
            </div>
          </div>
        </div>

        {showDetails && (
          <>
            {/* Décomposition par dimension */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                Décomposition du score
              </h4>
              
              <DimensionBar
                label="VLC"
                score={score.dimensions.vlc.score}
                maxScore={score.dimensions.vlc.maxScore}
              />
              <DimensionBar
                label="DPE"
                score={score.dimensions.dpe.score}
                maxScore={score.dimensions.dpe.maxScore}
              />
              <DimensionBar
                label="Patterns"
                score={score.dimensions.patterns.score}
                maxScore={score.dimensions.patterns.maxScore}
              />
              <DimensionBar
                label="Marché"
                score={score.dimensions.marche.score}
                maxScore={score.dimensions.marche.maxScore}
              />
            </div>

            {/* Anomalies détectées */}
            {score.indicateurs.anomaliesDetectees.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                  Anomalies détectées ({score.indicateurs.anomaliesDetectees.length})
                </h4>
                <div className="space-y-2">
                  {score.indicateurs.anomaliesDetectees.slice(0, 3).map((anomalie, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded-lg border text-sm ${
                        anomalie.gravite === "danger"
                          ? "bg-red-50 border-red-200 text-red-800"
                          : anomalie.gravite === "warning"
                          ? "bg-amber-50 border-amber-200 text-amber-800"
                          : "bg-blue-50 border-blue-200 text-blue-800"
                      }`}
                    >
                      <p className="font-medium">{anomalie.type}</p>
                      <p className="text-xs opacity-80">{anomalie.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// Composant pour les barres de dimension
function DimensionBar({
  label,
  score,
  maxScore,
}: {
  label: string;
  score: number;
  maxScore: number;
}) {
  const percentage = (score / maxScore) * 100;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">
          {score}/{maxScore} pts
        </span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
}

export default TaxRiskScoreDisplay;
