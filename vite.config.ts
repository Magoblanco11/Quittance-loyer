import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    // GitHub Codespaces sert le dev server via *.app.github.dev ;
    // sans cette entrée, Vite bloque la requête (host check ≥ 5.4.12).
    allowedHosts: [".app.github.dev"],
  },
  plugins: [react(), mode === "development" && componentTagger(), mcpPlugin()].filter(Boolean),

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  ssr: {
    // @googlemaps/js-api-loader is CJS-only — inline it so Node.js ESM interop
    // doesn't fail on the named `Loader` export during prerendering.
    noExternal: ["@googlemaps/js-api-loader"],
  },
}));
