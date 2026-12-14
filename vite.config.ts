import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Two build targets:
 * - `npm run build`      → normal, cache-friendly production build (default; used by Vercel).
 * - `npm run build:single` → one self-contained index.html (fonts/JS/CSS inlined) for
 *   offline sharing or "open the file directly" demos.
 */
const singleFile = process.env.SINGLE_FILE === "true";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), ...(singleFile ? [viteSingleFile()] : [])],
  // Bind to all interfaces so sandbox/preview hosts can reach the dev server.
  server: { host: "0.0.0.0", port: 5173, allowedHosts: true },
  preview: { host: "0.0.0.0", allowedHosts: true },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    target: "es2020",
    cssCodeSplit: !singleFile,
    sourcemap: false,
    reportCompressedSize: true,
    chunkSizeWarningLimit: 900,
    assetsInlineLimit: singleFile ? 100_000_000 : 4096,
    rollupOptions: singleFile
      ? {}
      : {
          output: {
            manualChunks: {
              react: ["react", "react-dom"],
              vendor: ["framer-motion", "lucide-react", "date-fns"],
            },
          },
        },
  },
});
