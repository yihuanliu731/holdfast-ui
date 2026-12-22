import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import tailwind from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const here = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react(), tailwind()],
  cacheDir: path.join(here, ".vite"),
  resolve: { alias: { "@": path.join(here, "src") }, dedupe: ["react", "react-dom"] },
  server: {
    port: Number(process.env.SITE_PORT ?? 5187),
    strictPort: true,
    fs: { allow: [here, fs.realpathSync(path.join(here, "node_modules/vite"))+"/.."] },
  },
})
