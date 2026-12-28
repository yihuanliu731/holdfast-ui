// The props table in meta.ts has to name exactly the props the type declares.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import ts from "typescript"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const only = process.argv.slice(2)
const names = fs.readdirSync(path.join(root, "registry")).filter((n) => fs.existsSync(path.join(root, "registry", n, "meta.ts")) && n !== "lib" && (!only.length || only.includes(n)))
const loadMeta = async (file) => {
  const js = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  return (await import(`data:text/javascript,${encodeURIComponent(js)}`)).meta
}
let bad = 0
const complain = (m) => { bad++; console.error(m) }
for (const name of names) {
  const file = path.join(root, "registry", name, "component.tsx")
  const meta = await loadMeta(path.join(root, "registry", name, "meta.ts"))
  const program = ts.createProgram([file], { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, skipLibCheck: true, strict: true, baseUrl: root, paths: JSON.parse(fs.readFileSync(path.join(root, "tsconfig.json"), "utf8")).compilerOptions.paths })
  const checker = program.getTypeChecker(), source = program.getSourceFile(file)
  const inOurFile = (symbol) => symbol.declarations?.some((d) => d.getSourceFile() === source)
  for (const table of meta.props) {
    const symbol = checker.getExportsOfModule(checker.getSymbolAtLocation(source)).find((s) => s.name === `${table.of}Props`)
    if (!symbol) { complain(`${name}: no exported type ${table.of}Props`); continue }
    const type = checker.getDeclaredTypeOfSymbol(symbol), parts = type.isUnion() ? type.types : [type]
    const real = new Set(parts.flatMap((t) => checker.getPropertiesOfType(t).filter((p) => inOurFile(p) && !(p.valueDeclaration?.type?.kind === ts.SyntaxKind.NeverKeyword)).map((p) => p.name)))
    const told = new Set(table.items.map((p) => p.name))
    for (const p of real) if (!told.has(p) && p !== "children") complain(`${name}: ${table.of}.${p} is missing from meta.ts`)
    for (const p of told) if (!real.has(p) && p !== "children" && !p.startsWith("...")) complain(`${name}: meta.ts lists ${table.of}.${p}, which does not exist`)
  }
  const code = fs.readFileSync(file, "utf8")
  const used = (re) => [...new Set([...code.matchAll(re)].map((m) => m[1]))].sort().join()
  if (used(/@\/registry\/base-nova\/ui\/([\w-]+)/g) !== [...meta.requires].sort().join()) complain(`${name}: requires says [${meta.requires}], the code imports [${used(/@\/registry\/base-nova\/ui\/([\w-]+)/g)}]`)
  if (used(/components\/holdfast-ui\/([\w-]+)/g) !== [...meta.uses].sort().join()) complain(`${name}: uses says [${meta.uses}], the code imports [${used(/components\/holdfast-ui\/([\w-]+)/g)}]`)
  const packages = [...new Set([...code.matchAll(/^(?:import|export)\b[^"';]*\bfrom\s+"([^"@./][^"]*|@[^/"]+\/[^"]+)"/gm)].map((m) => m[1]).filter((p) => !p.startsWith("@/") && !/^react(\/|$|-dom)/.test(p)).map((p) => p.split("/").slice(0, p.startsWith("@") ? 2 : 1).join("/")))].sort().join()
  if (packages !== [...meta.npm].sort().join()) complain(`${name}: npm says [${meta.npm}], the code imports [${packages}]`)
}
console.log(bad ? `${bad} problem(s)` : `${names.length} component(s) match their meta.ts`)
process.exit(bad ? 1 : 0)
void pathToFileURL
