import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const MIN_SAVINGS_EUR = 50;

export default defineTool({
  name: "check_contestation_eligibility",
  title: "Vérifier l'éligibilité à la contestation",
  description:
    "Indique si une contestation de taxe foncière est recommandée en fonction du gain estimé. Seuil minimum : 50 € d'économie annuelle.",
  inputSchema: {
    taxeActuelle: z.number().positive().describe("Montant annuel actuel de la taxe foncière, en euros."),
    taxeEstimee: z.number().positive().describe("Montant annuel recalculé/estimé de la taxe foncière, en euros."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ taxeActuelle, taxeEstimee }) => {
    const ecart = Math.round((taxeActuelle - taxeEstimee) * 100) / 100;
    const eligible = ecart >= MIN_SAVINGS_EUR;
    const message = eligible
      ? `Contestation recommandée : gain annuel estimé de ${ecart.toFixed(2)} €.`
      : ecart <= 0
        ? "Aucune contestation à faire : la taxe payée n'est pas supérieure à l'estimation."
        : `Gain estimé (${ecart.toFixed(2)} €) inférieur au seuil minimum de ${MIN_SAVINGS_EUR} €.`;

    const result = { eligible, ecartAnnuelEur: ecart, seuilMinimumEur: MIN_SAVINGS_EUR, message };
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      structuredContent: result,
    };
  },
});
