import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import tailwind from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { alias } from "./aliases"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..")
const outDir = path.resolve(root, process.env.SITE_OUT ?? "dist")

/**
 * Turns each source in data/showcase.json into a real module, so the buttons on
 * the home page are compiled from the very text shown next to them.
 */
function showcase(): Plugin {
  const prefix = "virtual:showcase/"
  const data = path.join(here, "data/showcase.json")
  return {
    name: "holdfast-showcase",
    resolveId: (id) => (id.startsWith(prefix) ? (id.endsWith(".tsx") ? id : `${id}.tsx`) : undefined),
    load(id) {
      if (!id.startsWith(prefix)) return
      this.addWatchFile(data)
      const version = id.slice(prefix.length, -".tsx".length)
      const source = (JSON.parse(fs.readFileSync(data, "utf8")) as Record<string, string>)[version]
      // Slot only matters with `asChild`, which the page never passes.
      return source
        .replace(/from "@\/lib\/utils"/, 'from "cn"')
        .replace(/import \{ Slot \} from "(@radix-ui\/react-slot|radix-ui)"/, 'const Slot = Object.assign("span", { Root: "span" as const })')
    },
  }
}

/** The date of the newest upstream version on record for each shadcn/ui part. */
function upstreamDates(): Plugin {
  const id = "virtual:upstream-dates"
  const folder = path.join(root, "originals/base-nova")
  return {
    name: "holdfast-upstream-dates",
    resolveId: (from) => (from === id ? `\0${id}` : undefined),
    load(from) {
      if (from !== `\0${id}`) return
      const files = fs.existsSync(folder) ? fs.readdirSync(folder).filter((f) => f.endsWith(".json")) : []
      const dates = files.map((f) => {
        const { versions } = JSON.parse(fs.readFileSync(path.join(folder, f), "utf8")) as { versions: { date: string }[] }
        return [f.slice(0, -".json".length), versions.map((v) => v.date).sort().at(-1)]
      })
      return `export default ${JSON.stringify(Object.fromEntries(dates))}`
    },
  }
}

/** After the client build, writes one HTML file per page. */
function prerendering(): Plugin {
  let server = false
  return {
    name: "holdfast-prerender",
    apply: "build",
    configResolved: (config) => { server = Boolean(config.build.ssr) },
    async closeBundle() {
      if (server) return
      const { prerender } = await import("./prerender.mjs")
      await prerender({ configFile: path.join(here, "vite.config.ts"), outDir })
    },
  }
}

export default defineConfig({
  root: here,
  base: process.env.SITE_BASE ?? "/holdfast-ui/",
  plugins: [showcase(), upstreamDates(), react(), tailwind(), prerendering()],
  resolve: { alias, dedupe: ["react", "react-dom"] },
  build: { target: "es2022", outDir, emptyOutDir: true },
  esbuild: { target: "es2022" },
  server: { port: Number(process.env.SITE_PORT ?? 5173), strictPort: true, fs: { allow: [root, fs.realpathSync(path.join(root, "node_modules"))] } },
})
