// The examples on the website, in the .md files and in the Skill are what people and
// their tools copy. Each has to compile against the real components.
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { it } from "node:test"
import { fileURLToPath } from "node:url"
import ts from "typescript"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), read = (p) => fs.readFileSync(path.join(root, p), "utf8")
const names = fs.readdirSync(path.join(root, "registry")).filter((n) => n !== "lib")
const usageOf = async (n) => (await import(`data:text/javascript,${encodeURIComponent(ts.transpileModule(read(`registry/${n}/meta.ts`), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText)}`)).meta.usage

/** Statements stay statements, elements at the start of a line become expressions. */
function asModule(usage) {
  const imports = [], body = []
  let open = null
  for (const line of usage.trim().split("\n")) {
    if (open) { open.push(line); if (/^(\/>|<\/)/.test(line)) { body.push(`void (<>${open.join("\n")}</>)`); open = null } }
    else if (/^import /.test(line)) imports.push(line.replace(/@\/components\/holdfast-ui\//, "@/registry/base-nova/components/holdfast-ui/").replace(/@\/lib\/holdfast-ui\//, "@/registry/base-nova/lib/holdfast-ui/"))
    else if (/^<.*(\/>|<\/[\w.]+>)$/.test(line)) body.push(`void (<>${line}</>)`)
    else if (/^</.test(line)) open = [line]
    else body.push(line)
  }
  assert.equal(open, null, "an element is not closed at the start of a line")
  return `import { useEffect, useRef, useState } from "react"\n${imports.join("\n")}\nexport async function Example() {\n${body.join("\n")}\n}\nvoid [useEffect, useRef, useState]\n`
}

it("every example compiles, and imports what it uses", async () => {
  const files = new Map(await Promise.all(names.map(async (n) => [path.join(root, "registry", n, "__usage.tsx"), asModule(await usageOf(n))])))
  const { options } = ts.parseJsonConfigFileContent(JSON.parse(read("tsconfig.json")), ts.sys, root), host = ts.createCompilerHost({ ...options, noEmit: true })
  const { fileExists, readFile, getSourceFile } = host
  host.fileExists = (f) => files.has(f) || fileExists(f)
  host.readFile = (f) => files.get(f) ?? readFile(f)
  host.getSourceFile = (f, ...rest) => (files.has(f) ? ts.createSourceFile(f, files.get(f), options.target, true, ts.ScriptKind.TSX) : getSourceFile.call(host, f, ...rest))
  const program = ts.createProgram([...files.keys(), path.join(root, "node_modules/vite/client.d.ts")], { ...options, noEmit: true }, host)
  // Names that are the reader's own (`api`, `members`) are unknown here, and so is what they return. Ours and shadcn/ui's have to be imported.
  const known = new Set()
  for (const f of [...names.map((n) => `registry/${n}/component.tsx`), ...fs.readdirSync(path.join(root, "site/src/components/ui")).map((f) => `site/src/components/ui/${f}`)]) for (const [, list, one] of read(f).matchAll(/export \{([^}]*)\}|export (?:async )?(?:function|const) (\w+)/g)) for (const n of one ? [one] : list.split(",").map((x) => x.trim().split(" as ").at(-1))) if (n) known.add(n)
  const wrong = []
  for (const f of files.keys()) {
    const name = path.basename(path.dirname(f)), source = program.getSourceFile(f)
    for (const d of [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]) {
      const text = ts.flattenDiagnosticMessageText(d.messageText, " "), missing = /^Cannot find name '(\w+)'/.exec(text)?.[1]
      if (missing ? !known.has(missing) : [2552, 7006, 7031, 18004, 18046].includes(d.code) || / on type '\{\}'/.test(text)) continue
      wrong.push(`${name}: ${text.slice(0, 200)}`)
    }
    if (/\bconfirm\(/.test(files.get(f)) && !/import \{[^}]*\bconfirm\b/.test(files.get(f))) wrong.push(`${name}: confirm() is the browser's own here`)
  }
  assert.deepEqual(wrong, [])
})
