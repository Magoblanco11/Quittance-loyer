import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Données officielles extraites du document IDL 2025-19-106-2 (éléments 87-107)
const OFFICIAL_DATA = {
  // Coefficients d'entretien (éléments 94-96)
  entretien: {
    excellent: { value: 1.20, element: 94 },
    bon: { value: 1.10, element: 94 },
    assez_bon: { value: 1.00, element: 95 },
    passable: { value: 0.90, element: 95 },
    mediocre: { value: 0.80, element: 96 },
  },
  
  // Coefficients de situation générale (éléments 97-99)
  situation_generale: {
    tres_bonne: { value: 0.10, element: 97 },
    bonne: { value: 0.05, element: 97 },
    normale: { value: 0.00, element: 98 },
    mediocre: { value: -0.05, element: 98 },
    mauvaise: { value: -0.10, element: 99 },
  },
  
  // Coefficients de situation particulière (éléments 97-99)
  situation_particuliere: {
    tres_favorable: { value: 0.10, element: 97 },
    favorable: { value: 0.05, element: 97 },
    neutre: { value: 0.00, element: 98 },
    defavorable: { value: -0.05, element: 98 },
    tres_defavorable: { value: -0.10, element: 99 },
  },
  
  // Pondérations de surface (éléments 88-90)
  ponderations: {
    P1: { value: 1.0, element: 88 },
    P2: { value: 0.5, element: 89 },
    P3: { value: 0.2, element: 89 },
    P4_1: { value: 0.5, element: 90 },
    P4_2: { value: 0.2, element: 90 },
  },
  
  // Équivalences superficielles en m² (éléments 91-93)
  equivalences: {
    eau_courante: { value: 4, element: 91 },
    electricite: { value: 2, element: 91 },
    gaz: { value: 2, element: 91 },
    chauffage_central: { value: 2, element: 92 },
    wc_interieur: { value: 3, element: 92 },
    salle_bain: { value: 5, element: 92 },
    lavabo: { value: 3, element: 93 },
    baignoire: { value: 5, element: 93 },
    douche: { value: 4, element: 93 },
    bidet: { value: 1, element: 93 },
    tout_egout: { value: 3, element: 93 },
    vide_ordures: { value: 3, element: 93 },
    ascenseur: { value: 2, element: 93 },
  },
  
  // Formules (éléments 100-102)
  formules: {
    correctif_ensemble: {
      type: "ADDITIVE",
      element: 100,
      description: "Coefficient_Entretien + Situation_Générale + Situation_Particulière",
    },
  },
  
  // Coefficients d'importance par tranches (éléments 103-105)
  importance_tranches: {
    1: [{ range: "0-40", coef: 2.55 }, { range: "41-320", coef: 0.90 }],
    2: [{ range: "0-30", coef: 2.30 }, { range: "31-280", coef: 0.90 }],
    3: [{ range: "0-20", coef: 2.10 }, { range: "21-240", coef: 0.90 }],
    4: [{ range: "0-20", coef: 1.85 }, { range: "21-200", coef: 0.90 }],
    5: [{ range: "0-20", coef: 1.60 }, { range: "21-160", coef: 0.90 }],
    6: [{ range: "0-20", coef: 1.35 }, { range: "21-120", coef: 0.90 }],
    7: [{ range: "0-20", coef: 1.10 }, { range: "21-100", coef: 0.90 }],
    8: [{ range: "0-20", coef: 0.85 }, { range: "21-80", coef: 0.90 }],
  },
  
  // Règles de planchonnement (éléments 106-107)
  planchonnement: {
    plancher: { value: 0.5, element: 106 },
    plafond: { value: 1.5, element: 106 },
    lissage_annuel: { value: 0.10, element: 107 },
  },
};

interface ValidationRequest {
  validationType: string;
  userValue: unknown;
  context?: Record<string, unknown>;
}

interface ValidationResponse {
  isValid: boolean;
  officialValue?: unknown;
  sourceElement?: number;
  sourceDescription?: string;
  suggestion?: string;
  confidence: "high" | "medium" | "low";
}

function validateAgainstOfficial(request: ValidationRequest): ValidationResponse {
  const { validationType, userValue, context = {} } = request;

  switch (validationType) {
    case "coefficient_entretien": {
      const key = String(userValue);
      const official = OFFICIAL_DATA.entretien[key as keyof typeof OFFICIAL_DATA.entretien];
      if (!official) {
        return {
          isValid: false,
          suggestion: `Valeur "${key}" non reconnue. Valeurs acceptées: ${Object.keys(OFFICIAL_DATA.entretien).join(", ")}`,
          confidence: "high",
        };
      }
      return {
        isValid: true,
        officialValue: official.value,
        sourceElement: official.element,
        sourceDescription: `Coefficient d'entretien: ${key}`,
        confidence: "high",
      };
    }

    case "coefficient_situation_generale": {
      const key = String(userValue);
      const official = OFFICIAL_DATA.situation_generale[key as keyof typeof OFFICIAL_DATA.situation_generale];
      if (!official) {
        return {
          isValid: false,
          suggestion: `Valeur "${key}" non reconnue`,
          confidence: "high",
        };
      }
      return {
        isValid: true,
        officialValue: official.value,
        sourceElement: official.element,
        sourceDescription: `Situation générale: ${key}`,
        confidence: "high",
      };
    }

    case "coefficient_situation_particuliere": {
      const key = String(userValue);
      const official = OFFICIAL_DATA.situation_particuliere[key as keyof typeof OFFICIAL_DATA.situation_particuliere];
      if (!official) {
        return {
          isValid: false,
          suggestion: `Valeur "${key}" non reconnue`,
          confidence: "high",
        };
      }
      return {
        isValid: true,
        officialValue: official.value,
        sourceElement: official.element,
        sourceDescription: `Situation particulière: ${key}`,
        confidence: "high",
      };
    }

    case "ponderation": {
      const type = context.type as string;
      const value = Number(userValue);
      const official = OFFICIAL_DATA.ponderations[type as keyof typeof OFFICIAL_DATA.ponderations];
      if (!official) {
        return {
          isValid: false,
          suggestion: `Type de pondération "${type}" non reconnu`,
          confidence: "high",
        };
      }
      const isValid = Math.abs(value - official.value) < 0.001;
      return {
        isValid,
        officialValue: official.value,
        sourceElement: official.element,
        sourceDescription: `Pondération ${type}`,
        suggestion: isValid ? undefined : `La valeur officielle est ${official.value}`,
        confidence: "high",
      };
    }

    case "equivalence_superficielle": {
      const equipement = context.equipement as string;
      const value = Number(userValue);
      const official = OFFICIAL_DATA.equivalences[equipement as keyof typeof OFFICIAL_DATA.equivalences];
      if (!official) {
        return {
          isValid: true,
          suggestion: `Équipement "${equipement}" non trouvé dans les références`,
          confidence: "low",
        };
      }
      const isValid = Math.abs(value - official.value) < 0.001;
      return {
        isValid,
        officialValue: official.value,
        sourceElement: official.element,
        sourceDescription: `Équivalence superficielle: ${equipement}`,
        suggestion: isValid ? undefined : `La valeur officielle est ${official.value} m²`,
        confidence: "high",
      };
    }

    case "formule_correctif_ensemble": {
      const { entretienKey, situationGeneraleKey, situationParticuliereKey, result } = context as {
        entretienKey: string;
        situationGeneraleKey: string;
        situationParticuliereKey: string;
        result: number;
      };

      const entretien = OFFICIAL_DATA.entretien[entretienKey as keyof typeof OFFICIAL_DATA.entretien];
      const sitGen = OFFICIAL_DATA.situation_generale[situationGeneraleKey as keyof typeof OFFICIAL_DATA.situation_generale];
      const sitPart = OFFICIAL_DATA.situation_particuliere[situationParticuliereKey as keyof typeof OFFICIAL_DATA.situation_particuliere];

      if (!entretien || !sitGen || !sitPart) {
        return {
          isValid: false,
          suggestion: "Un ou plusieurs coefficients non trouvés",
          confidence: "high",
        };
      }

      // Formule ADDITIVE officielle
      const officialResult = entretien.value + sitGen.value + sitPart.value;
      const isValid = Math.abs(result - officialResult) < 0.01;

      return {
        isValid,
        officialValue: officialResult,
        sourceElement: OFFICIAL_DATA.formules.correctif_ensemble.element,
        sourceDescription: `Formule ADDITIVE: ${entretien.value} + ${sitGen.value} + ${sitPart.value} = ${officialResult}`,
        suggestion: isValid ? undefined : `Résultat attendu: ${officialResult} (formule ADDITIVE!)`,
        confidence: "high",
      };
    }

    default:
      return {
        isValid: false,
        suggestion: `Type de validation "${validationType}" non supporté`,
        confidence: "low",
      };
  }
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const request: ValidationRequest = await req.json();
    console.log("Validation request:", JSON.stringify(request));

    const result = validateAgainstOfficial(request);
    console.log("Validation result:", JSON.stringify(result));

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Validation error:", error);
    return new Response(
      JSON.stringify({
        isValid: false,
        suggestion: `Erreur: ${error instanceof Error ? error.message : "Erreur inconnue"}`,
        confidence: "low",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
