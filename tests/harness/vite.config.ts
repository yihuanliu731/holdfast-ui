import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import tailwind from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { alias } from "../../site/aliases"

const here = path.dirname(fileURLToPath(import.meta.url))
/** Every npm module that a component or a shadcn/ui part imports. */
function packages() {
  const found = new Set(["react", "react-dom", "react-dom/client", "react/jsx-dev-runtime", "react/jsx-runtime"]), root = path.join(here, "../..")
  const read = (dir: string): void => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const file = path.join(dir, e.name)
    if (e.isDirectory()) read(file)
    else if (/\.tsx?$/.test(e.name) && e.name !== "e2e.ts") for (const [, from] of fs.readFileSync(file, "utf8").matchAll(/^(?:import|export)\b[^"';]*\bfrom\s+["']([^"'.][^"']*)["']/gm)) if (!from.startsWith("@/")) found.add(from)
  })
  read(path.join(root, "registry")); read(path.join(root, "site/src/components"))
  return [...found]
}

export default defineConfig({
  root: here,
  // One per port: two runs at the same time would otherwise reload each other's pages.
  cacheDir: path.join(here, `../../test-results/.vite-${process.env.HF_PORT ?? 5180}`),
  // Listed up front: a package found halfway through a test reloads the page.
  optimizeDeps: { include: packages() },
  plugins: [react(), tailwind()],
  resolve: { alias, dedupe: ["react", "react-dom"] },
  build: { target: "es2022" },
  esbuild: { target: "es2022" },
  server: { port: Number(process.env.HF_PORT ?? 5180), strictPort: true, fs: { allow: [path.join(here, "../.."), fs.realpathSync(path.join(here, "../../node_modules"))] } },
})
