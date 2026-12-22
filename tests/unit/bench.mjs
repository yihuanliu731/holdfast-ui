// A registry on this machine that can publish new versions, and throwaway projects.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../cli/index.mjs")
const COLOR = { inlineColors: { light: {}, dark: {} }, cssVars: { light: {}, dark: {} }, inlineColorsTemplate: "", cssVarsTemplate: "" }

export async function startRegistry() {
  const published = new Map(), originals = new Map()
  const server = http.createServer((req, res) => {
    const send = (code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(body)) }
    const url = decodeURIComponent(req.url)
    let m
    if ((m = /^\/r\/styles\/([\w-]+)\/([\w-]+)\.json$/.exec(url)) || (m = /^\/site\/r\/([\w-]+)\/([\w-]+)\.json$/.exec(url)) || (m = /^\/evil\/([\w-]+)\/([\w-]+)\.json$/.exec(url))) { const item = published.get(m[2]); return item ? send(200, typeof item === "function" ? item(m[1]) : item) : send(404, { error: "not found" }) }
    if ((m = /^\/site\/originals\/(.+)\/([\w-]+)\.json$/.exec(url))) return originals.has(m[2]) ? send(200, { versions: originals.get(m[2]) }) : send(404, {})
    if (url.startsWith("/r/colors/")) return send(200, COLOR)
    if (url === "/r/registries.json") return send(200, [])
    send(404, { error: "not found" })
  })
  await new Promise((r) => server.listen(0, "127.0.0.1", r))
  const at = `http://127.0.0.1:${server.address().port}`
  return {
    at, originals,
    publish(name, content, extra = {}) { published.set(name, (style) => ({ name, type: "registry:ui", dependencies: [], files: [{ path: `registry/${style}/ui/${name}.tsx`, type: "registry:ui", content }], ...extra })) },
    publishRaw(name, item) { published.set(name, item) },
    close: () => server.close(),
  }
}

export function project({ style = "base-nova", files = {}, pkg = {}, git = true, registries } = {}) {
  const cwd = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "hf-")))
  const put = (p, text) => { fs.mkdirSync(path.dirname(path.join(cwd, p)), { recursive: true }); fs.writeFileSync(path.join(cwd, p), text) }
  put("package.json", JSON.stringify({ name: "demo", private: true, dependencies: { react: "19", tailwindcss: "4.1.0", cn: "0.5.2" }, ...pkg }, null, 2) + "\n")
  put("tsconfig.json", JSON.stringify({ compilerOptions: { jsx: "react-jsx", module: "esnext", moduleResolution: "bundler", baseUrl: ".", paths: { "@/*": ["./src/*"] } } }))
  put("components.json", JSON.stringify({ $schema: "https://ui.shadcn.com/schema.json", style, rsc: false, tsx: true, tailwind: { config: "", css: "src/index.css", baseColor: "neutral", cssVariables: true, prefix: "" }, iconLibrary: "lucide", aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" }, ...(registries && { registries }) }, null, 2))
  put("src/index.css", '@import "tailwindcss";\n\n:root {\n  --background: white;\n  --primary: black;\n  --mine: 1px;\n}\n\n.dark {\n  --primary: white;\n}\n')
  put("src/lib/utils.ts", "export const cn = (...a: string[]) => a.join(\" \")\n")
  put(".gitignore", "node_modules\n")
  for (const [p, text] of Object.entries(files)) put(p, text)
  const g = (...a) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { cwd, encoding: "utf8" }).stdout
  if (git) { g("init", "-q"); g("add", "-A"); g("commit", "-qm", "start") }
  return { cwd, put, git: g, save: (m = "work") => { g("add", "-A"); g("commit", "-qm", m) }, read: (p) => fs.readFileSync(path.join(cwd, p), "utf8"), has: (p) => fs.existsSync(path.join(cwd, p)), remove: () => fs.rmSync(cwd, { recursive: true, force: true }) }
}

export function runner(registry) {
  return (p, ...args) => new Promise((done) => {
    const child = spawn(process.execPath, [CLI, ...args], { cwd: p.cwd, env: { ...process.env, REGISTRY_URL: `${registry.at}/r`, HOLDFAST_UI_SITE: `${registry.at}/site`, NO_COLOR: "1" }, stdio: ["ignore", "pipe", "pipe"] })
    let out = ""
    child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d))
    child.on("close", (code) => done({ code, out }))
  })
}
