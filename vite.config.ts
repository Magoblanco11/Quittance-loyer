import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    // GitHub Codespaces sert le dev server via *.app.github.dev ;
    // sans cette entrée, Vite bloque la requête (host check ≥ 5.4.12).
    allowedHosts: [".app.github.dev"],
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
