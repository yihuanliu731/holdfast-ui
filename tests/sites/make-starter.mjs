#!/usr/bin/env node
// Copies the starter app into a fresh folder.
//   node make-starter.mjs <out-dir> [--conventions]
// `--conventions` adds a CLAUDE.md with a few house rules of this little project.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const [out, ...flags] = process.argv.slice(2)
if (!out) throw new Error("usage: node make-starter.mjs <out-dir> [--conventions]")
if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error(`${out} is not empty`)

const from = path.join(path.dirname(fileURLToPath(import.meta.url)), "starter")
const skip = new Set(["node_modules", "dist", ".vite", "test-results"])
fs.cpSync(from, out, { recursive: true, filter: (src) => !skip.has(path.basename(src)) })

if (flags.includes("--conventions")) {
  fs.writeFileSync(
    path.join(out, "CLAUDE.md"),
    `# 北辰后台

内部用的小后台，React + TypeScript + Vite。

## 约定

- 包管理用 npm，不要换成别的；没有说好之前不加新依赖。
- 一个页面一个文件，放在 \`src/pages/\`，路由登记在 \`src/App.tsx\`。
- 数据只从 \`src/api/\` 里的函数拿，页面里不要自己造假数据。
- 金额和日期用 \`src/lib/format.ts\` 里的函数显示。
- 改完跑一遍 \`npm run build\`，要能过。
- 提交信息用中文，一句话说清改了什么。
`,
  )
}
console.log(`created ${out}`)
