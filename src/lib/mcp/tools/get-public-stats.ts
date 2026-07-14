import { defineTool } from "@lovable.dev/mcp-js";

export default defineTool({
  name: "get_public_stats",
  title: "Statistiques publiques",
  description: "Retourne les statistiques publiques agrégées de MaTaxeFoncière.fr (nombre de dossiers traités).",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async () => {
    const supabaseUrl = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY ?? process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !anonKey) {
      return {
        content: [{ type: "text", text: "Statistiques publiques indisponibles (configuration serveur manquante)." }],
        isError: true,
      };
    }
    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/get-stats-public`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${anonKey}`, apikey: anonKey },
        body: "{}",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { content: [{ type: "text", text: `Erreur: ${res.status}` }], isError: true };
      }
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      };
    } catch (e) {
      return { content: [{ type: "text", text: `Erreur réseau: ${(e as Error).message}` }], isError: true };
    }
  },
});
