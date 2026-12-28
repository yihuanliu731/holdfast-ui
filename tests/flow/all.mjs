// Every component at once in an empty project: they install, compile under strict options, and build.
//   node tests/flow/all.mjs
import { spawn } from "node:child_process"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const SITE = "https://yihuanliu731.github.io/holdfast-ui"
const names = fs.readdirSync(path.join(root, "registry")).filter((n) => n !== "lib" && fs.existsSync(path.join(root, "registry", n, "meta.ts")))
const folder = path.join(root, "site/public")
const server = http.createServer((q, r) => { const f = path.join(folder, decodeURIComponent(q.url)); if (!f.startsWith(folder) || !fs.existsSync(f)) { r.writeHead(404); return r.end("{}") } r.writeHead(200, { "content-type": "application/json" }); r.end(fs.readFileSync(f, "utf8").replaceAll(SITE, at)) })
await new Promise((done) => server.listen(0, "127.0.0.1", done))
const at = `http://127.0.0.1:${server.address().port}`
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "hf-all-")), env = { ...process.env, HOLDFAST_UI_SITE: at, CI: "1", NO_COLOR: "1" }
const put = (p, text) => { fs.mkdirSync(path.dirname(path.join(cwd, p)), { recursive: true }); fs.writeFileSync(path.join(cwd, p), text) }
const run = (label, cmd, ...args) => new Promise((done, stop) => {
  const child = spawn(cmd, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] })
  let out = ""
  child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d))
  child.on("close", (code) => { console.log(`${code ? "✗" : "✓"} ${label}`); if (!code) return done(out); console.log(out.slice(-4000)); stop(new Error(label)) })
})
try {
  put("package.json", JSON.stringify({ name: "web", private: true, type: "module", dependencies: { react: "^19.0.0", "react-dom": "^19.0.0", "@base-ui/react": "^1.10.0", cn: "^0.5.2", "class-variance-authority": "^0.7.1", "lucide-react": "^1.0.0", clsx: "^2.1.1", "tailwind-merge": "^3.0.0", "tw-animate-css": "^1.4.0" }, devDependencies: { "@types/react": "^19.0.0", "@types/react-dom": "^19.0.0", "@vitejs/plugin-react": "^5.0.0", "@tailwindcss/vite": "^4.1.0", tailwindcss: "^4.1.0", typescript: "~5.9.0", vite: "^7.0.0" } }, null, 2) + "\n")
  put("tsconfig.json", JSON.stringify({ compilerOptions: { target: "ES2022", lib: ["ES2022", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noUnusedLocals: true, noUnusedParameters: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true, noFallthroughCasesInSwitch: true, noUncheckedIndexedAccess: true, noEmit: true, skipLibCheck: true, types: ["vite/client"], paths: { "@/*": ["./src/*"] } }, include: ["src"] }, null, 2))
  put("vite.config.ts", 'import react from "@vitejs/plugin-react"\nimport tailwind from "@tailwindcss/vite"\nimport path from "node:path"\nexport default { plugins: [react(), tailwind()], resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } } }\n')
  put("index.html", '<!doctype html><div id="root"></div><script type="module" src="/src/main.tsx"></script>\n')
  put("components.json", JSON.stringify({ $schema: "https://ui.shadcn.com/schema.json", style: "base-nova", rsc: false, tsx: true, tailwind: { config: "", css: "src/index.css", baseColor: "neutral", cssVariables: true, prefix: "" }, iconLibrary: "lucide", aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" } }, null, 2) + "\n")
  put("src/index.css", '@import "tailwindcss";\n@import "tw-animate-css";\n@custom-variant dark (&:is(.dark *));\n')
  put("src/lib/utils.ts", 'import { clsx, type ClassValue } from "clsx"\nimport { twMerge } from "tailwind-merge"\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs))\n}\n')
  put("src/main.tsx", "")
  await run("the empty project installs", "npm", "install", "--ignore-scripts", "--no-audit", "--no-fund", "--prefer-offline")
  await run(`${names.length} components install`, process.execPath, path.join(root, "cli/index.mjs"), "add", ...names.map((n) => `@holdfast-ui/${n}`))
  const missing = names.filter((n) => !fs.existsSync(path.join(cwd, `src/components/holdfast-ui/${n}.tsx`)))
  if (missing.length) throw new Error(`not there: ${missing}`)
  put("src/main.tsx", `import "./index.css"\n${names.map((n, i) => `import * as c${i} from "@/components/holdfast-ui/${n}"`).join("\n")}\n\nexport const all = [${names.map((_, i) => `c${i}`)}]\nconsole.log(all.length)\n`)
  await run("they compile under strict options", "npx", "tsc", "-p", ".")
  await run("they build", "npx", "vite", "build")
  // The classes are read from the installed files, so the movements have to be in the stylesheet by now.
  const css = fs.readdirSync(path.join(cwd, "dist/assets")).filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(path.join(cwd, "dist/assets", f), "utf8")).join("")
  const lost = [...fs.readFileSync(path.join(root, "design/motion.css"), "utf8").matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]).filter((k) => fs.readFileSync(path.join(root, "design/motion.css"), "utf8").includes(k) && !css.includes(k))
  console.log(lost.length ? `? movements nobody uses, or that got lost: ${lost}` : "✓ every movement is in the stylesheet")
  console.log("packages:", Object.keys(JSON.parse(fs.readFileSync(path.join(cwd, "package.json"), "utf8")).dependencies).join(", "))
} catch (error) {
  console.log(String(error)); process.exitCode = 1
} finally {
  server.close()
  fs.rmSync(cwd, { recursive: true, force: true })
}
