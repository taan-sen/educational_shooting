import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages (taan-sen/educational_shooting): VITE_BASE=/educational_shooting/ via .env.production.
// Local dev (`npm run dev`) uses "/" unless VITE_BASE is set in the shell.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base = env.VITE_BASE || "/";

  return {
    base,
    plugins: [react()],
    server: {
      host: true,
      port: 5173,
    },
    build: {
      outDir: "dist",
      sourcemap: false,
    },
  };
});
