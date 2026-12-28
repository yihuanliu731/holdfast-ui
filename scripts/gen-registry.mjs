// Writes what people and their tools download: the registry, the Markdown pages,
// llms.txt, DESIGN.md and the Skill's reference files.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (p) => fs.readFileSync(path.join(root, p), "utf8")
const write = (p, text) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), text) }
/** Components are fetched from here, and it stays: it is written into the projects of other people. */
export const SITE = "https://yihuanliu731.github.io/holdfast-ui"
/** The website, for whoever reads. */
const HOME = "https://holdfast.yihuanliu.com"
// The files are the same for every Base UI style; only the shadcn/ui parts next to them differ.
export const STYLES = ["nova", "vega", "maia", "lyra", "mira", "luma", "rhea", "sera"].map((s) => `base-${s}`)
const { version } = JSON.parse(read("package.json"))
const tokens = JSON.parse(read("design/tokens.json")), motion = JSON.parse(read("design/motion.json"))
const REQUIRES = "Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*)."

const evaluate = async (p) => (await import(`data:text/javascript,${encodeURIComponent(ts.transpileModule(read(p), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText)}`)).meta
const names = fs.readdirSync(path.join(root, "registry")).filter((n) => n !== "lib" && fs.existsSync(path.join(root, "registry", n, "meta.ts"))).sort()
export const metas = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await evaluate(`registry/${n}/meta.ts`)])))
const libs = fs.readdirSync(path.join(root, "registry/lib")).filter((f) => f !== "meta.ts").map((f) => ({ file: f, name: `lib-${f.replace(/\.tsx?$/, "")}` }))

// With `rsc: false` the shadcn command takes this line out of every second file it
// writes, not of all, so the same helper came out differently each time and the next
// `add` stopped to ask about overwriting it. It leaves the line alone when it ends in ";".
const published = (code) => code.replace(/^"use client"\n/, '"use client";\n')

const states = ["success", "warning", "info"]
/** The colours a component uses beyond shadcn/ui's basic ones. A project that has them keeps its own. */
const statusVars = (code) => {
  const names = [...states.filter((s) => new RegExp(`-${s}\\b`).test(code)).flatMap((s) => [s, `${s}-foreground`, `${s}-vivid`]), ...[1, 2, 3, 4, 5].map((n) => `chart-${n}`).filter((n) => /-chart-(?:\$\{|\d)/.test(code) && (code.includes(n) || /chart-\$\{/.test(code)))]
  if (!names.length) return {}
  const pick = (mode) => Object.fromEntries(names.map((n) => [n, tokens[mode][n]]))
  return { cssVars: { theme: Object.fromEntries(names.map((n) => [`color-${n}`, `var(--${n})`])), light: pick("light"), dark: pick("dark") } }
}
const imports = (code, re) => [...new Set([...code.matchAll(re)].map((m) => m[1]))]
const ourUrl = (style, name) => `${SITE}/r/${style}/${name}.json`
// Only real import lines: words such as from "thinking" to "done" also stand in comments.
const packages = (code) => imports(code, /^(?:import|export)\b[^"';]*\bfrom\s+"([^"@./][^"]*|@[^/"]+\/[^"]+)"/gm).filter((p) => !p.startsWith("@/") && !/^react(\/|$|-dom)/.test(p)).map((p) => (p.startsWith("@") ? p.split("/").slice(0, 2).join("/") : p.split("/")[0])).filter((p, i, a) => a.indexOf(p) === i).sort()

for (const style of STYLES) {
  const deps = (code) => [...imports(code, /@\/registry\/base-nova\/ui\/([\w-]+)/g), ...imports(code, /holdfast-ui\/([\w-]+)"/g).map((n) => ourUrl(style, libs.some((l) => l.name === `lib-${n}`) ? `lib-${n}` : n))]
  const items = []
  const put = (item) => { items.push(item); write(`site/public/r/${style}/${item.name}.json`, JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry-item.json", ...item }, null, 2) + "\n") }
  for (const { file, name } of libs) {
    const code = read(`registry/lib/${file}`)
    put({ name, type: "registry:lib", title: name, description: "Shared by the holdfast-ui components.", dependencies: packages(code), registryDependencies: deps(code), ...(name === "lib-motion" && { cssVars: { theme: motion.theme }, css: Object.fromEntries(Object.entries(motion.keyframes).map(([n, steps]) => [`@keyframes ${n}`, steps])) }), files: [{ path: `registry/base-nova/lib/holdfast-ui/${file}`, type: "registry:lib", content: published(code) }], meta: { version } })
  }
  for (const name of names) {
    const code = read(`registry/${name}/component.tsx`), m = metas[name]
    put({ name, type: "registry:component", title: m.title.en, description: m.summary.en, dependencies: packages(code), registryDependencies: deps(code), ...statusVars(code), files: [{ path: `registry/base-nova/components/holdfast-ui/${name}.tsx`, type: "registry:component", content: published(code) }], meta: { version } })
  }
  put({ name: "theme", type: "registry:theme", title: tokens.name, description: "The colours of the holdfast-ui design standard, light and dark.", cssVars: { theme: Object.fromEntries(states.flatMap((s) => [s, `${s}-foreground`, `${s}-vivid`]).map((n) => [`color-${n}`, `var(--${n})`])), light: { radius: tokens.radius, ...tokens.light }, dark: tokens.dark }, meta: { version } })
  write(`site/public/r/${style}/registry.json`, JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "holdfast-ui", homepage: HOME, items: items.map(({ files, ...i }) => ({ ...i, files: files?.map(({ content, ...f }) => { void content; return f }) })) }, null, 2) + "\n")
}

// ---- Words -----------------------------------------------------------------
const rules = JSON.parse(read("design/rules.json"))
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.map((c) => String(c ?? "").replaceAll("|", "\\|").replaceAll("\n", " ")).join(" | ")} |`)].join("\n")
const T = {
  en: { install: "Install", needs: REQUIRES, noTerminal: "Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:", usage: "Use", when: "When to use it", not: "When to use something else", props: "Props", texts: "Built-in texts", textsHow: "English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale=\"zh\">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.", head: ["Name", "Type", "Default", "What it does"], keys: "Keyboard", keyHead: ["Key", "What happens"], motion: "Reduced motion", tested: "What was tested", testedText: "Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.", from: "Built on", source: "Source", log: "Changes" },
  zh: { install: "安装", needs: "需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。", noTerminal: "没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：", usage: "用法", when: "什么时候用", not: "什么时候别用", props: "参数", texts: "自带的文字", textsHow: "自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale=\"zh\">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。", head: ["名字", "类型", "默认", "作用"], keys: "键盘", keyHead: ["按键", "会怎样"], motion: "减少动画时", tested: "测过什么", testedText: "在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。", from: "用到的上游组件", source: "源码", log: "更新记录" },
}
/** The import paths as `shadcn add` writes them in a project with the usual aliases. */
const installed = (code) => code.replace(/@\/registry\/base-nova\/(ui|lib|components)\//g, (_, kind) => (kind === "ui" ? "@/components/ui/" : `@/${kind}/`))
export function markdown(name, lang) {
  const m = metas[name], t = T[lang], list = (xs) => xs.map((x) => `- ${x[lang]}`).join("\n")
  return `# ${m.title[lang]} (\`${name}\`)

${m.summary[lang]}

## ${t.install}

${t.needs}

\`\`\`sh
npx shadcn@latest registry add "@holdfast-ui=${SITE}/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/${name}
\`\`\`

${t.noTerminal}

\`\`\`sh
npx --no-install holdfast-ui add @holdfast-ui/${name}
\`\`\`

## ${t.usage}

\`\`\`tsx
${m.usage.trim()}
\`\`\`

## ${t.when}

${list(m.whenToUse)}

## ${t.not}

${list(m.whenNotToUse)}

## ${t.props}

${m.props.map((p) => `### ${p.of}\n\n${table(t.head, p.items.map((i) => [`\`${i.name}\``, `\`${i.type}\``, i.default ? `\`${i.default}\`` : "", i.description[lang]]))}`).join("\n\n")}

## ${t.texts}

${t.textsHow}

## ${t.keys}

${table(t.keyHead, m.keyboard.map((k) => [k.keys, k.does[lang]]))}

## ${t.motion}

${m.reducedMotion[lang]}

## ${t.tested}

${t.testedText}

## ${t.from}

${[...m.requires.map((r) => `- shadcn/ui \`${r}\``), ...m.uses.map((r) => `- holdfast-ui \`${r}\``)].join("\n") || "-"}

## ${t.log}

${m.changelog.map((c) => `- ${c.version}, ${c.date}: ${c.note[lang]}`).join("\n")}

## ${t.source}

\`\`\`tsx
${installed(read(`registry/${name}/component.tsx`)).trim()}
\`\`\`
`
}
for (const n of names) { write(`site/public/c/${n}.md`, markdown(n, "en")); write(`site/public/zh/c/${n}.md`, markdown(n, "zh")) }

const install = (a) => (a.kind === "ours" ? `\`npx --no-install holdfast-ui add @holdfast-ui/${a.name}\`` : a.kind === "shadcn" ? `\`npx --no-install holdfast-ui add ${a.name}\`` : "")
const needsTable = table(["You need", "Use", "Note", "Install"], rules.needs.filter((n) => n.answer.kind !== "ours" || metas[n.answer.name]).map(({ need, answer: a }) => [need.en, a.kind === "ours" ? `**${a.name}** (holdfast-ui)` : a.kind === "shadcn" ? `${a.name} (shadcn/ui)` : "your own, by the rules", a.note.en, install(a)]))
// Code in backticks; a description of what happens as plain words.
const sample = (x) => (typeof x === "string" ? `\`${x}\`` : x.en)
const ruleText = rules.sections.map((s) => `## ${s.title.en}\n\n${s.rules.map((r) => `- **${r.id}**${r.checkable ? " (checked)" : ""} ${r.text.en}${r.good || r.bad ? `\n  ${[r.good && `Good: ${sample(r.good)}`, r.bad && `Bad: ${sample(r.bad)}`].filter(Boolean).join("  ")}` : ""}${r.source ? `\n  After: [${r.source.name}](${r.source.url})` : ""}`).join("\n")}`).join("\n\n")
const design = `# Design standard

Generated from \`design/\`, version ${version}. Rules marked "checked" are counted by \`holdfast-ui audit\`. The others need eyes.

${ruleText}

## What to use for what

${needsTable}
`
write("DESIGN.md", design)
write("skills/holdfast-ui/references/standard.md", `# The standard\n\nVersion ${version}. Rules marked "checked" are counted by \`audit\`. The others need eyes.\n\n${ruleText}\n`)
write("skills/holdfast-ui/references/what-to-use.md", `# What to use for what\n\nVersion ${version}. Look the need up here before writing any interface code.\n\n${needsTable}\n`)
// One small file per component: whoever builds a page reads the two or three it needs, not all of them.
const inShort = (n) => { const m = metas[n]; return `# ${n}\n\n${m.summary.en}\n\nUse it for: ${m.whenToUse.map((x) => x.en).join(" ")}\nUse something else for: ${m.whenNotToUse.map((x) => x.en).join(" ")}\n\n\`\`\`tsx\n${m.usage.trim()}\n\`\`\`\n\n${m.props.map((p) => `${p.of}: ${p.items.map((i) => `\`${i.name}\` ${i.type.replaceAll("\n", " ")}${i.default ? ` = ${i.default}` : ""}`).join("; ")}`).join("\n\n")}\n\nEvery prop explained: ${HOME}/c/${n}.md\n` }
fs.rmSync(path.join(root, "skills/holdfast-ui/references/components"), { recursive: true, force: true })
for (const n of names) write(`skills/holdfast-ui/references/components/${n}.md`, inShort(n))
write("skills/holdfast-ui/references/components.md", `# The components\n\nVersion ${version}. Find the one you need here, then read its own file before using it: it has an example and every prop. Do not guess a prop. Import from \`@/components/holdfast-ui/<name>\`.\n\n${names.map((n) => `- [${n}](components/${n}.md): ${metas[n].summary.en}`).join("\n")}\n\nThe built-in texts ("Loading…", "Try again", "Required") are in English and Chinese. They follow the page once the app is wrapped:\n\n\`\`\`tsx\nimport { HoldfastLocale } from "@/lib/holdfast-ui/labels"\n\n<HoldfastLocale locale="zh"><App /></HoldfastLocale>\n\`\`\`\n\nFor any other language, or to change one text, pass \`labels\` to the component.\n`)
write("site/public/llms.txt", `# Holdfast UI

> React components that finish the job, on top of shadcn/ui and Base UI. A design standard an AI can follow and a command that checks it. Updates that keep your edits.

${REQUIRES}

## Components

${names.map((n) => `- [${n}](${HOME}/c/${n}.md): ${metas[n].summary.en}`).join("\n")}

The built-in texts are in English and Chinese: \`<HoldfastLocale locale="zh">\` around the app, from \`@/lib/holdfast-ui/labels\`. Any other language through \`labels\`.

## The standard

- [Design standard](${HOME}/DESIGN.md): colours, type, space, states, words, and what to use for what
`)
write("site/public/DESIGN.md", design)

// What the site shows about where things come from.
if (fs.existsSync(path.join(root, "originals"))) fs.cpSync(path.join(root, "originals"), path.join(root, "site/public/originals"), { recursive: true })
console.log(`${names.length} components, ${libs.length} shared files, ${STYLES.length} styles`)
