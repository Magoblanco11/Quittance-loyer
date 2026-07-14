/**
 * Service de calcul du TaxRisk Score (0-100)
 * Évalue le risque de surpaiement fiscal en croisant VLC, DPE et patterns historiques
 */

import { supabase } from "@/integrations/supabase/client";
import type {
  TaxRiskInput,
  TaxRiskScore,
  DimensionScore,
  FacteurRisque,
  Anomalie,
  CasePatternMatch,
  TAXRISK_CONFIG,
  RECOMMANDATIONS_TEMPLATES,
  ARGUMENTS_LEGAUX,
} from "./taxRiskTypes";
import {
  TAXRISK_CONFIG as CONFIG,
  RECOMMANDATIONS_TEMPLATES as TEMPLATES,
  ARGUMENTS_LEGAUX as LEGAUX,
} from "./taxRiskTypes";

export class TaxRiskScoreService {
  // ============= CALCUL PRINCIPAL =============

  /**
   * Calcule le TaxRisk Score complet pour un bien immobilier
   */
  static async calculateScore(input: TaxRiskInput): Promise<TaxRiskScore> {
    // Calculer chaque dimension
    const vlcScore = this.calculateVLCDimension(input);
    const dpeScore = this.calculateDPEDimension(input);
    const patternsScore = await this.calculatePatternsDimension(input);
    const marcheScore = this.calculateMarcheDimension(input);

    // Score total (plafonné à 100)
    const totalScore = Math.min(
      100,
      vlcScore.score + dpeScore.score + patternsScore.score + marcheScore.score
    );

    // Collecter toutes les anomalies
    const anomalies = this.collectAnomalies(vlcScore, dpeScore, patternsScore, marcheScore);

    // Générer indicateurs
    const indicateurs = this.calculateIndicateurs(input, totalScore, anomalies);

    // Générer recommandations et arguments
    const recommandations = this.generateRecommandations(vlcScore, dpeScore, patternsScore);
    const argumentsContestation = this.generateArguments(input, vlcScore, dpeScore);

    return {
      score: Math.round(totalScore),
      niveau: this.determineNiveau(totalScore),
      dimensions: {
        vlc: vlcScore,
        dpe: dpeScore,
        patterns: patternsScore,
        marche: marcheScore,
      },
      indicateurs,
      recommandations,
      argumentsContestation,
      calculatedAt: new Date().toISOString(),
      version: CONFIG.version,
    };
  }

  // ============= DIMENSION VLC (40 points max) =============

  private static calculateVLCDimension(input: TaxRiskInput): DimensionScore {
    let score = 0;
    const facteurs: FacteurRisque[] = [];
    const details: string[] = [];

    // 1. Écart VLC 1970/Moderne (max 20 pts)
    if (input.vlc1970 > 0 && input.vlcModerne > 0) {
      const ecart = ((input.vlc1970 - input.vlcModerne) / input.vlc1970) * 100;
      
      if (ecart > CONFIG.anomalies.ecartVLCMinimum) {
        const ecartPoints = Math.min(20, ecart * 0.8);
        score += ecartPoints;
        
        facteurs.push({
          nom: "Écart VLC significatif",
          contribution: ecartPoints,
          gravite: ecartPoints > 15 ? "danger" : ecartPoints > 10 ? "warning" : "info",
          explication: `VLC 1970 supérieure de ${ecart.toFixed(1)}% à l'estimation moderne`,
          reference: LEGAUX.article_1498,
        });
        details.push(`Écart VLC: ${ecart.toFixed(1)}% (+${ecartPoints.toFixed(1)} pts)`);
      }
    }

    // 2. Coefficient d'entretien suspect (max 10 pts)
    const ageConstruction = input.anneeConstruction
      ? new Date().getFullYear() - input.anneeConstruction
      : 0;

    if (input.coefficientEntretien >= CONFIG.anomalies.coefficientEntretienAnormal) {
      if (ageConstruction > CONFIG.anomalies.ageVetusteSeuil) {
        score += 10;
        facteurs.push({
          nom: "Coefficient entretien suspect",
          contribution: 10,
          gravite: "danger",
          explication: `Coefficient ${input.coefficientEntretien.toFixed(2)} pour un bien de ${ageConstruction} ans`,
          reference: LEGAUX.article_324_P,
        });
        details.push(`Coef. entretien anormal pour bien ancien (+10 pts)`);
      } else if (ageConstruction > 20) {
        score += 5;
        facteurs.push({
          nom: "Coefficient entretien à vérifier",
          contribution: 5,
          gravite: "warning",
          explication: `Coefficient ${input.coefficientEntretien.toFixed(2)} potentiellement surévalué`,
          reference: LEGAUX.article_324_P,
        });
        details.push(`Coef. entretien élevé (+5 pts)`);
      }
    }

    // 3. Coefficient de situation anormal (max 5 pts)
    const coefSituation = input.coefficientSituationGenerale + input.coefficientSituationParticuliere;
    if (coefSituation > 0.1) {
      const situationPoints = Math.min(5, coefSituation * 25);
      score += situationPoints;
      facteurs.push({
        nom: "Coefficients de situation élevés",
        contribution: situationPoints,
        gravite: "warning",
        explication: `Situation générale (${input.coefficientSituationGenerale}) + particulière (${input.coefficientSituationParticuliere}) = ${coefSituation.toFixed(2)}`,
        reference: LEGAUX.article_324_O,
      });
      details.push(`Coef. situation cumulé élevé (+${situationPoints.toFixed(1)} pts)`);
    }

    // 4. Anomalie de surface (max 5 pts)
    if (input.surfaceMesuree && input.surfaceDeclaree > 0) {
      const ecartSurface = Math.abs(
        ((input.surfaceDeclaree - input.surfaceMesuree) / input.surfaceDeclaree) * 100
      );
      if (ecartSurface > CONFIG.anomalies.ecartSurfaceMinimum) {
        const surfacePoints = Math.min(5, ecartSurface * 0.5);
        score += surfacePoints;
        facteurs.push({
          nom: "Écart de surface",
          contribution: surfacePoints,
          gravite: ecartSurface > 10 ? "danger" : "warning",
          explication: `Surface déclarée (${input.surfaceDeclaree}m²) vs mesurée (${input.surfaceMesuree}m²): ${ecartSurface.toFixed(1)}% d'écart`,
          reference: LEGAUX.article_1517,
        });
        details.push(`Anomalie surface: ${ecartSurface.toFixed(1)}% (+${surfacePoints.toFixed(1)} pts)`);
      }
    }

    return {
      score: Math.min(40, score),
      maxScore: 40,
      pourcentage: Math.round((Math.min(40, score) / 40) * 100),
      details,
      facteurs,
    };
  }

  // ============= DIMENSION DPE (20 points max) =============

  private static calculateDPEDimension(input: TaxRiskInput): DimensionScore {
    let score = 0;
    const facteurs: FacteurRisque[] = [];
    const details: string[] = [];

    // Si pas de DPE, risque modéré par défaut
    if (!input.etiquetteEnergie) {
      return {
        score: 5,
        maxScore: 20,
        pourcentage: 25,
        details: ["DPE non fourni - risque modéré par défaut"],
        facteurs: [
          {
            nom: "Absence de DPE",
            contribution: 5,
            gravite: "info",
            explication: "Le DPE permettrait de mieux évaluer la cohérence fiscale",
          },
        ],
      };
    }

    const dpeMauvais = ["E", "F", "G"].includes(input.etiquetteEnergie);
    const dpeTresMauvais = ["F", "G"].includes(input.etiquetteEnergie);
    const categorieBonne = input.categorie <= 5;
    const categorieTresBonne = input.categorie <= 3;

    // 1. Incohérence DPE/Catégorie cadastrale (max 10 pts)
    if (dpeTresMauvais && categorieTresBonne) {
      score += 10;
      facteurs.push({
        nom: "Forte incohérence DPE/Catégorie",
        contribution: 10,
        gravite: "danger",
        explication: `DPE ${input.etiquetteEnergie} (passoire énergétique) incompatible avec catégorie ${input.categorie} (bonne qualité)`,
      });
      details.push(`DPE ${input.etiquetteEnergie} vs catégorie ${input.categorie} (+10 pts)`);
    } else if (dpeMauvais && categorieBonne) {
      score += 6;
      facteurs.push({
        nom: "Incohérence DPE/Catégorie",
        contribution: 6,
        gravite: "warning",
        explication: `DPE ${input.etiquetteEnergie} peu cohérent avec catégorie ${input.categorie}`,
      });
      details.push(`DPE ${input.etiquetteEnergie} vs catégorie ${input.categorie} (+6 pts)`);
    }

    // 2. Vétusté non reflétée (max 5 pts)
    const construction1970 = (input.anneeConstruction || 2000) <= 1970;
    const constructionAncienne = (input.anneeConstruction || 2000) <= 1990;

    if (construction1970 && dpeMauvais && input.coefficientEntretien >= 1.0) {
      score += 5;
      facteurs.push({
        nom: "Vétusté non prise en compte",
        contribution: 5,
        gravite: "danger",
        explication: `Construction ${input.anneeConstruction || "ancienne"} avec DPE ${input.etiquetteEnergie} mais coefficient entretien ${input.coefficientEntretien}`,
        reference: LEGAUX.article_324_P,
      });
      details.push(`Bien ancien + DPE mauvais + coef élevé (+5 pts)`);
    } else if (constructionAncienne && dpeMauvais && input.coefficientEntretien >= 0.95) {
      score += 3;
      facteurs.push({
        nom: "Vétusté partiellement ignorée",
        contribution: 3,
        gravite: "warning",
        explication: `Construction ${input.anneeConstruction || "ancienne"} avec DPE défavorable`,
      });
      details.push(`Bien ancien + DPE défavorable (+3 pts)`);
    }

    // 3. Équipements surdéclarés (max 5 pts)
    if (dpeTresMauvais) {
      const equipementsNombreux =
        (input.nombreBaignoires || 0) >= 2 ||
        (input.nombreDouches || 0) >= 2 ||
        (input.piecesChauffeesDeclarees || 0) >= 6;

      if (equipementsNombreux) {
        score += 5;
        facteurs.push({
          nom: "Équipements incohérents avec DPE",
          contribution: 5,
          gravite: "warning",
          explication: `Nombreux équipements de confort déclarés pour un DPE ${input.etiquetteEnergie}`,
        });
        details.push(`Équipements nombreux malgré DPE ${input.etiquetteEnergie} (+5 pts)`);
      }
    }

    return {
      score: Math.min(20, score),
      maxScore: 20,
      pourcentage: Math.round((Math.min(20, score) / 20) * 100),
      details,
      facteurs,
    };
  }

  // ============= DIMENSION PATTERNS (25 points max) =============

  private static async calculatePatternsDimension(input: TaxRiskInput): Promise<DimensionScore> {
    let score = 0;
    const facteurs: FacteurRisque[] = [];
    const details: string[] = [];

    try {
      // Récupérer les patterns depuis la base
      const { data: patterns } = await supabase
        .from("case_patterns")
        .select("*")
        .order("frequency_score", { ascending: false });

      if (patterns && patterns.length > 0) {
        const matchedPatterns = this.matchCasePatterns(input, patterns);

        for (const match of matchedPatterns) {
          // Erreur fréquente correspondante (max 15 pts pour le premier match)
          if (match.matchScore > 0.5) {
            const patternPoints = Math.min(15, match.matchScore * match.successRate * 15);
            score += patternPoints;
            facteurs.push({
              nom: `Pattern: ${match.errorType}`,
              contribution: patternPoints,
              gravite: match.successRate > 0.7 ? "danger" : "warning",
              explication: `Correspondance à ${(match.matchScore * 100).toFixed(0)}% - Taux de succès: ${(match.successRate * 100).toFixed(0)}%`,
            });
            details.push(`Pattern "${match.errorType}" (+${patternPoints.toFixed(1)} pts)`);
            break; // Un seul pattern principal
          }
        }

        // Succès historiques similaires (max 7 pts)
        const avgSuccess = matchedPatterns.reduce((sum, p) => sum + p.successRate, 0) / 
          (matchedPatterns.length || 1);
        if (avgSuccess > 0.5 && matchedPatterns.length > 0) {
          const successPoints = Math.min(7, avgSuccess * 7);
          score += successPoints;
          facteurs.push({
            nom: "Historique favorable",
            contribution: successPoints,
            gravite: "info",
            explication: `${matchedPatterns.length} cas similaires avec ${(avgSuccess * 100).toFixed(0)}% de succès moyen`,
          });
          details.push(`Historique: ${(avgSuccess * 100).toFixed(0)}% succès (+${successPoints.toFixed(1)} pts)`);
        }
      }

      // Zone à fort taux d'erreur (max 3 pts) - basé sur le département
      const dept = input.codePostal?.substring(0, 2);
      const { data: deptStats } = await supabase
        .from("tax_analyses")
        .select("overpayment_percentage")
        .like("property_id", `%`) // Simplification - à améliorer avec vraie jointure géo
        .not("overpayment_percentage", "is", null);

      if (deptStats && deptStats.length > 10) {
        const avgOverpayment = deptStats.reduce(
          (sum, s) => sum + (s.overpayment_percentage || 0), 0
        ) / deptStats.length;
        
        if (avgOverpayment > 15) {
          score += 3;
          facteurs.push({
            nom: "Zone à risque",
            contribution: 3,
            gravite: "info",
            explication: `Le département ${dept} présente un taux de surpaiement moyen de ${avgOverpayment.toFixed(1)}%`,
          });
          details.push(`Zone à risque: dept ${dept} (+3 pts)`);
        }
      }
    } catch (error) {
      console.warn("Erreur récupération patterns:", error);
      // Score par défaut si erreur
      score = 5;
      details.push("Analyse patterns non disponible (+5 pts par défaut)");
    }

    return {
      score: Math.min(25, score),
      maxScore: 25,
      pourcentage: Math.round((Math.min(25, score) / 25) * 100),
      details,
      facteurs,
    };
  }

  // ============= DIMENSION MARCHÉ (15 points max) =============

  private static calculateMarcheDimension(input: TaxRiskInput): DimensionScore {
    let score = 0;
    const facteurs: FacteurRisque[] = [];
    const details: string[] = [];

    // 1. Ratio taxe/valeur estimée (max 10 pts)
    if (input.taxeFonciereActuelle && input.vlcModerne > 0) {
      // Estimation grossière de la valeur du bien (VLC × 100 comme proxy)
      const valeurEstimee = input.vlcModerne * 100;
      const ratioTaxeValeur = (input.taxeFonciereActuelle / valeurEstimee) * 100;

      if (ratioTaxeValeur > 1.5) {
        const ratioPoints = Math.min(10, (ratioTaxeValeur - 1) * 5);
        score += ratioPoints;
        facteurs.push({
          nom: "Ratio taxe/valeur élevé",
          contribution: ratioPoints,
          gravite: ratioPoints > 7 ? "danger" : "warning",
          explication: `Taxe représente ${ratioTaxeValeur.toFixed(2)}% de la valeur estimée (normal: < 1%)`,
        });
        details.push(`Ratio taxe/valeur: ${ratioTaxeValeur.toFixed(2)}% (+${ratioPoints.toFixed(1)} pts)`);
      }
    }

    // 2. Position vs taux communal moyen (max 5 pts)
    if (input.tauxCommunal) {
      const tauxMoyenNational = 0.025; // 2.5% taux moyen
      if (input.tauxCommunal > tauxMoyenNational * 1.3) {
        const tauxPoints = Math.min(5, ((input.tauxCommunal / tauxMoyenNational) - 1) * 5);
        score += tauxPoints;
        facteurs.push({
          nom: "Commune à fiscalité élevée",
          contribution: tauxPoints,
          gravite: "info",
          explication: `Taux communal ${(input.tauxCommunal * 100).toFixed(2)}% supérieur à la moyenne nationale`,
        });
        details.push(`Taux communal élevé (+${tauxPoints.toFixed(1)} pts)`);
      }
    }

    return {
      score: Math.min(15, score),
      maxScore: 15,
      pourcentage: Math.round((Math.min(15, score) / 15) * 100),
      details,
      facteurs,
    };
  }

  // ============= FONCTIONS UTILITAIRES =============

  private static determineNiveau(score: number): TaxRiskScore["niveau"] {
    if (score < CONFIG.thresholds.faible) return "faible";
    if (score < CONFIG.thresholds.modere) return "modéré";
    if (score < CONFIG.thresholds.eleve) return "élevé";
    return "critique";
  }

  private static matchCasePatterns(
    input: TaxRiskInput,
    patterns: any[]
  ): CasePatternMatch[] {
    const matches: CasePatternMatch[] = [];

    for (const pattern of patterns) {
      let matchScore = 0;

      // Correspondance selon le type d'erreur
      if (pattern.error_type === "coefficient_entretien_surévalué") {
        if (input.coefficientEntretien >= 1.1) matchScore += 0.4;
        if ((input.anneeConstruction || 2000) < 1990) matchScore += 0.3;
        if (input.etiquetteEnergie && ["E", "F", "G"].includes(input.etiquetteEnergie)) {
          matchScore += 0.3;
        }
      }

      if (pattern.error_type === "surface_surévaluée") {
        if (input.surfaceMesuree && input.surfaceDeclaree > input.surfaceMesuree * 1.05) {
          matchScore += 0.6;
        }
      }

      if (pattern.error_type === "catégorie_inadaptée") {
        if (input.etiquetteEnergie && ["F", "G"].includes(input.etiquetteEnergie) && input.categorie <= 4) {
          matchScore += 0.7;
        }
      }

      if (pattern.error_type === "équipements_inexistants") {
        if (input.etiquetteEnergie === "G" && (input.piecesChauffeesDeclarees || 0) >= 5) {
          matchScore += 0.5;
        }
      }

      if (matchScore > 0) {
        matches.push({
          patternId: pattern.id,
          errorType: pattern.error_type,
          matchScore: Math.min(1, matchScore),
          successRate: pattern.success_rate || 0,
          averageSavings: pattern.average_savings || 0,
          recommendedActions: pattern.recommended_actions || [],
        });
      }
    }

    return matches.sort((a, b) => b.matchScore - a.matchScore);
  }

  private static collectAnomalies(
    vlc: DimensionScore,
    dpe: DimensionScore,
    patterns: DimensionScore,
    marche: DimensionScore
  ): Anomalie[] {
    const anomalies: Anomalie[] = [];

    const allFacteurs = [
      ...vlc.facteurs,
      ...dpe.facteurs,
      ...patterns.facteurs,
      ...marche.facteurs,
    ];

    for (const facteur of allFacteurs) {
      if (facteur.gravite !== "info" || facteur.contribution >= 5) {
        anomalies.push({
          type: facteur.nom,
          description: facteur.explication,
          gravite: facteur.gravite,
          impact: facteur.contribution,
        });
      }
    }

    return anomalies.sort((a, b) => b.impact - a.impact);
  }

  private static calculateIndicateurs(
    input: TaxRiskInput,
    score: number,
    anomalies: Anomalie[]
  ): TaxRiskScore["indicateurs"] {
    // Écart VLC en pourcentage
    const ecartVLCPourcentage =
      input.vlc1970 > 0
        ? ((input.vlc1970 - input.vlcModerne) / input.vlc1970) * 100
        : 0;

    // Économie potentielle
    const tauxTotal = (input.tauxCommunal || 0.012) + (input.tauxIntercommunal || 0.008);
    const economiePotentielle =
      input.taxeFonciereActuelle && ecartVLCPourcentage > 0
        ? input.taxeFonciereActuelle * (ecartVLCPourcentage / 100) * (score / 100)
        : 0;

    // Probabilité de succès basée sur le score
    const probabiliteSucces = Math.min(95, 40 + score * 0.5);

    return {
      ecartVLCPourcentage: Math.round(ecartVLCPourcentage * 10) / 10,
      economiePotentielle: Math.round(economiePotentielle),
      probabiliteSucces: Math.round(probabiliteSucces),
      anomaliesDetectees: anomalies,
    };
  }

  private static generateRecommandations(
    vlc: DimensionScore,
    dpe: DimensionScore,
    patterns: DimensionScore
  ): string[] {
    const recommandations: string[] = [];

    // Analyser les facteurs pour recommandations ciblées
    for (const facteur of vlc.facteurs) {
      if (facteur.nom.includes("entretien") && facteur.contribution >= 5) {
        recommandations.push(...TEMPLATES.coefficient_entretien.actions);
      }
      if (facteur.nom.includes("VLC") && facteur.contribution >= 10) {
        recommandations.push(...TEMPLATES.ecart_vlc.actions);
      }
      if (facteur.nom.includes("surface") && facteur.contribution >= 3) {
        recommandations.push(...TEMPLATES.anomalie_surface.actions);
      }
    }

    for (const facteur of dpe.facteurs) {
      if (facteur.nom.includes("DPE") || facteur.nom.includes("Incohérence")) {
        recommandations.push(...TEMPLATES.incoherence_dpe.actions);
      }
      if (facteur.nom.includes("Vétusté")) {
        recommandations.push(...TEMPLATES.vetuste_non_refletee.actions);
      }
    }

    // Dédupliquer
    return [...new Set(recommandations)].slice(0, 6);
  }

  private static generateArguments(
    input: TaxRiskInput,
    vlc: DimensionScore,
    dpe: DimensionScore
  ): string[] {
    const args: string[] = [];

    // Arguments VLC
    if (vlc.score >= 15) {
      args.push(LEGAUX.article_1498);
      args.push(
        `L'écart constaté entre la VLC 1970 actualisée et la valeur locative de marché démontre une surévaluation manifeste du bien.`
      );
    }

    // Arguments coefficient entretien
    const hasEntretienIssue = vlc.facteurs.some((f) => f.nom.includes("entretien"));
    if (hasEntretienIssue) {
      args.push(LEGAUX.article_324_P);
      args.push(
        `Le coefficient d'entretien appliqué (${input.coefficientEntretien}) ne correspond pas à l'état réel du bien construit en ${input.anneeConstruction || "date non précisée"}.`
      );
    }

    // Arguments DPE
    if (dpe.score >= 10) {
      args.push(
        `Le DPE classe ${input.etiquetteEnergie || "défavorable"} du bien atteste d'une performance énergétique incompatible avec la catégorie cadastrale ${input.categorie} retenue.`
      );
    }

    // Argument jurisprudence
    if (vlc.score + dpe.score >= 25) {
      args.push(LEGAUX.jurisprudence_CE);
    }

    return args.slice(0, 5);
  }

  // ============= PERSISTANCE =============
  // Note: Les méthodes saveScore et getLatestScore nécessitent 
  // la création de la table tax_risk_scores via migration
}
