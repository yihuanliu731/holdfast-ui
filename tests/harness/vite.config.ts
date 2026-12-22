import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import tailwind from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { alias } from "../../site/aliases"

const here = path.dirname(fileURLToPath(import.meta.url))
export default defineConfig({
  root: here,
  cacheDir: path.join(here, "../../test-results/.vite"),
  plugins: [react(), tailwind()],
  resolve: { alias, dedupe: ["react", "react-dom"] },
  build: { target: "es2022" },
  esbuild: { target: "es2022" },
  server: { port: Number(process.env.HF_PORT ?? 5180), strictPort: true, fs: { allow: [path.join(here, "../.."), fs.realpathSync(path.join(here, "../../node_modules"))] } },
})
