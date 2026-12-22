// The whole way through, in real projects, against the real shadcn/ui registry:
// install what was current in the past, change it, set up, update, build, take it out.
//   node tests/flow/run.mjs [npm-base | npm-radix | pnpm-monorepo]
import { spawn } from "node:child_process"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { readConfig, renderText } from "../../cli/render.mjs"

// Our own registry, served from here unless HOLDFAST_UI_SITE names the real one.
const SITE = "https://yihuanliu731.github.io/holdfast-ui"
async function serve(folder) {
  const server = http.createServer((q, r) => { const f = path.join(folder, decodeURIComponent(q.url)); if (!f.startsWith(folder) || !fs.existsSync(f)) { r.writeHead(404); return r.end("{}") } r.writeHead(200, { "content-type": "application/json" }); r.end(fs.readFileSync(f, "utf8").replaceAll(SITE, at)) })
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  const at = `http://127.0.0.1:${server.address().port}`
  server.unref()
  return at
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const PARTS = ["button", "input", "select", "dialog"]
const kinds = {
  "npm-base": { style: "base-nova", originals: "base-nova", manager: "npm", app: ".", deps: { "@base-ui/react": "^1.10.0", cn: "^0.5.2" }, ours: true },
  "npm-radix": { style: "new-york", originals: "new-york-v4", manager: "npm", app: ".", deps: { "radix-ui": "^1.4.3", cn: "^0.5.2" }, ours: false },
  "pnpm-monorepo": { style: "base-nova", originals: "base-nova", manager: "pnpm", app: "apps/web", deps: { "@base-ui/react": "^1.10.0", cn: "^0.5.2" }, ours: true },
}
const site = process.env.HOLDFAST_UI_SITE ?? (await serve(path.join(root, "site/public")))
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(kinds)

for (const name of wanted) {
  const k = kinds[name], top = fs.mkdtempSync(path.join(os.tmpdir(), `hf-${name}-`)), cwd = path.join(top, k.app), env = { ...process.env, HOLDFAST_UI_SITE: site, CI: "1", NO_COLOR: "1" }
  const put = (p, text) => { fs.mkdirSync(path.dirname(path.join(cwd, p)), { recursive: true }); fs.writeFileSync(path.join(cwd, p), text) }
  const run = (dir, cmd, ...args) => new Promise((done) => {
    const child = spawn(cmd, args, { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"] })
    let out = ""
    child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d))
    child.on("error", (e) => done({ code: 127, out: String(e) })); child.on("close", (code) => done({ code, out }))
  })
  const step = (label, r, ok = r.code === 0) => { console.log(`${ok ? "✓" : "✗"} ${name}: ${label}`); if (!ok) { console.log(r.out.slice(-3000)); process.exitCode = 1; throw new Error(label) } return r }
  const save = async (date) => { await run(top, "git", "add", "-A"); if (date) env.GIT_AUTHOR_DATE = env.GIT_COMMITTER_DATE = `${date}T12:00:00Z`; await run(top, "git", "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "work"); delete env.GIT_AUTHOR_DATE; delete env.GIT_COMMITTER_DATE }
  try {
    const pack = JSON.parse((await run(root, "npm", "pack", "--json", "--ignore-scripts", "--pack-destination", top)).out.replace(/^[^[]*/, ""))[0]
    if (k.app !== ".") { fs.writeFileSync(path.join(top, "package.json"), JSON.stringify({ name: "top", private: true }, null, 2)); fs.writeFileSync(path.join(top, "pnpm-workspace.yaml"), 'packages: ["apps/*"]\n') }
    put("package.json", JSON.stringify({ name: "web", private: true, type: "module", scripts: { build: "tsc -p . && vite build" }, dependencies: { react: "^19.0.0", "react-dom": "^19.0.0", "class-variance-authority": "^0.7.1", "lucide-react": "^1.0.0", clsx: "^2.1.1", "tailwind-merge": "^3.0.0", "tw-animate-css": "^1.4.0", ...k.deps }, devDependencies: { "@types/react": "^19.0.0", "@types/react-dom": "^19.0.0", "@vitejs/plugin-react": "^5.0.0", "@tailwindcss/vite": "^4.1.0", tailwindcss: "^4.1.0", typescript: "~5.9.0", vite: "^7.0.0" } }, null, 2) + "\n")
    put("tsconfig.json", JSON.stringify({ compilerOptions: { target: "ES2022", lib: ["ES2023", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noUnusedLocals: true, noUnusedParameters: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true, noFallthroughCasesInSwitch: true, noUncheckedIndexedAccess: true, noEmit: true, skipLibCheck: true, types: ["vite/client"], paths: { "@/*": ["./src/*"] } }, include: ["src"] }, null, 2))
    put("vite.config.ts", 'import react from "@vitejs/plugin-react"\nimport tailwind from "@tailwindcss/vite"\nimport path from "node:path"\nexport default { plugins: [react(), tailwind()], resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } } }\n')
    put("index.html", '<!doctype html><div id="root"></div><script type="module" src="/src/main.tsx"></script>\n')
    put("components.json", JSON.stringify({ $schema: "https://ui.shadcn.com/schema.json", style: k.style, rsc: false, tsx: true, tailwind: { config: "", css: "src/index.css", baseColor: "neutral", cssVariables: true, prefix: "" }, iconLibrary: "lucide", aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" } }, null, 2) + "\n")
    put("src/index.css", '@import "tailwindcss";\n@import "tw-animate-css";\n@custom-variant dark (&:is(.dark *));\n\n:root {\n  --radius: 0.625rem;\n  --background: white;\n  --foreground: black;\n  --primary: black;\n  --primary-foreground: white;\n  --border: #ddd;\n  --ring: #999;\n}\n@theme inline {\n  --color-background: var(--background);\n  --color-foreground: var(--foreground);\n  --color-primary: var(--primary);\n  --color-primary-foreground: var(--primary-foreground);\n  --color-border: var(--border);\n  --color-ring: var(--ring);\n  --radius-md: calc(var(--radius) * 0.8);\n  --radius-lg: var(--radius);\n}\n')
    put("src/lib/utils.ts", 'import { clsx, type ClassValue } from "clsx"\nimport { twMerge } from "tailwind-merge"\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs))\n}\n')
    fs.writeFileSync(path.join(top, ".gitignore"), "node_modules\ndist\n*.tgz\n")
    await run(top, "git", "init", "-q")
    // Parts as they were months ago, with changes somebody made.
    let edited = 0
    for (const part of PARTS) {
      const versions = JSON.parse(fs.readFileSync(path.join(root, `originals/${k.originals}/${part}.json`), "utf8")).versions, { text: old, date } = versions[Math.min(4, versions.length - 1)]
      // As `shadcn add` would have written it that day: real icons, real import paths.
      put(`src/components/ui/${part}.tsx`, await renderText({ path: `ui/${part}.tsx`, content: old }, await readConfig(cwd)))
      // Committed on its own day, the way it would have been.
      await save(date)
    }
    for (const part of PARTS) { const p = `src/components/ui/${part}.tsx`, before = fs.readFileSync(path.join(cwd, p), "utf8"), after = before.replace(/rounded-(md|lg)\b/, "rounded-2xl"); if (after !== before) edited++; put(p, after) }
    await save()
    const uses = 'import { createRoot } from "react-dom/client"\nimport "./index.css"\nimport { Button } from "@/components/ui/button"\nimport { Input } from "@/components/ui/input"\n'
    put("src/main.tsx", `${uses}\ncreateRoot(document.getElementById("root")!).render(<><Button>Save</Button><Input aria-label="Name" /></>)\n`)
    step("installs", await run(top, k.manager, "install", ...(k.manager === "npm" ? ["--ignore-scripts", "--no-audit", "--no-fund", "--prefer-offline"] : ["--ignore-scripts", "--prefer-offline"])))
    await save()
    env.HOLDFAST_UI_SPEC = `file:${path.join(top, pack.filename)}`
    step("init", await run(cwd, process.execPath, path.join(root, "cli/index.mjs"), "init", "--yes", "--theme"))
    step("the rules sit next to the app", { code: 0, out: "" }, fs.existsSync(path.join(cwd, "AGENTS.md")) && fs.existsSync(path.join(cwd, ".agents/skills/holdfast-ui/SKILL.md")))
    await save()
    const hf = (...a) => (k.manager === "npm" ? run(cwd, "npx", "--no-install", "holdfast-ui", ...a) : run(cwd, "pnpm", "exec", "holdfast-ui", ...a))
    const { files } = JSON.parse(fs.readFileSync(path.join(cwd, "holdfast-ui.json"), "utf8")); step(`init found the originals of all ${PARTS.length} parts, and git proves them`, { code: 0, out: JSON.stringify(files, null, 1) }, PARTS.every((p) => files[`src/components/ui/${p}.tsx`]?.base === "exact"))
    await save()
    const up = await hf("update", "--install"); console.log(up.out.trim().split("\n").map((l) => `    ${l}`).join("\n")); step("update", up, up.code <= 1)
    const kept = PARTS.filter((p) => fs.readFileSync(path.join(cwd, `src/components/ui/${p}.tsx`), "utf8").includes("rounded-2xl")).length; step(`${kept} of ${edited} edits are still there`, up, kept === edited)
    await save()
    if (k.ours) {
      step("adds all of ours", await hf("add", ...fs.readdirSync(path.join(root, "registry")).filter((n) => n !== "lib").map((n) => `@holdfast-ui/${n}`)))
      put("src/main.tsx", `${uses}import { confirm, ConfirmHost } from "@/components/holdfast-ui/confirm"\nimport { DataView, useAsyncData } from "@/components/holdfast-ui/data-view"\n\nfunction App() {\n  const people = useAsyncData(async () => ["Ada"], [])\n  return <><Button onClick={() => void confirm({ title: "Delete?" })}>Delete</Button><Input aria-label="Name" /><DataView {...people}>{(list) => <p>{list.join()}</p>}</DataView><ConfirmHost /></>\n}\ncreateRoot(document.getElementById("root")!).render(<App />)\n`)
    } else { const r = await hf("add", "@holdfast-ui/confirm"); step("says why ours does not fit Radix", r, r.code === 2 && /needs shadcn\/ui on Base UI/.test(r.out)) }
    step("type checks and builds", await run(cwd, k.manager, "run", "build"))
    const a = await hf("audit", "src/main.tsx"); step("audit runs", a)
    await save()
    step("uninit", await hf("uninit", "--yes")); step("nothing of ours is left", { code: 0, out: "" }, !fs.existsSync(path.join(cwd, ".agents")) && !fs.existsSync(path.join(cwd, "AGENTS.md")) && !/holdfast-ui"/.test(fs.readFileSync(path.join(cwd, "package.json"), "utf8")))
  } catch (error) { if (!process.exitCode) { console.error(error); process.exitCode = 1 } } finally { fs.rmSync(top, { recursive: true, force: true }) }
}
