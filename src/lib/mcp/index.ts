import { defineMcp } from "@lovable.dev/mcp-js";
import listGuidesTool from "./tools/list-guides";
import checkContestationEligibilityTool from "./tools/check-contestation-eligibility";
import getPublicStatsTool from "./tools/get-public-stats";

export default defineMcp({
  name: "ma-taxe-fonciere-mcp",
  title: "Ma Taxe Foncière — MCP",
  version: "0.1.0",
  instructions:
    "Outils publics de MaTaxeFoncière.fr : lister les guides éditoriaux sur la taxe foncière française, vérifier si une contestation est recommandée (seuil 50 €), et lire les statistiques publiques agrégées.",
  tools: [listGuidesTool, checkContestationEligibilityTool, getPublicStatsTool],
});
