#!/usr/bin/env node
// Measures one finished project.
//   node run.mjs <app-dir> <D1|D2|D3|F1|F2|F3> <starter-dir> <result.json> [port]
// The app needs its node_modules already (see tests/sites/link.mjs).
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { countColors } from "./colors.mjs"

const [app, task, starter, out, port = "5187"] = process.argv.slice(2)
if (!out) throw new Error("usage: node run.mjs <app-dir> <task> <starter-dir> <result.json> [port]")
const here = path.dirname(fileURLToPath(import.meta.url))
const work = path.resolve(app, "_metrics")
fs.rmSync(out, { force: true })
fs.mkdirSync(work, { recursive: true })
for (const f of ["metrics.spec.ts", "pw.config.ts"]) fs.copyFileSync(path.join(here, f), path.join(work, f))
const run = spawnSync("npx", ["playwright", "test", "-c", "_metrics/pw.config.ts"], {
  cwd: app,
  stdio: "inherit",
  env: { ...process.env, TASK: task, OUT: path.resolve(out), SITE_PORT: port },
})
fs.rmSync(work, { recursive: true, force: true })
if (!fs.existsSync(out)) {
  console.error("no result: the app did not start")
  process.exit(run.status ?? 1)
}
const result = JSON.parse(fs.readFileSync(out, "utf8"))
result.colors = countColors(app, starter)
fs.writeFileSync(out, JSON.stringify(result, null, 2))
for (const [name, m] of Object.entries(result.metrics)) console.log(`${task} ${m.verdict.padEnd(3, "　")} ${name}${m.detail ? `  (${m.detail})` : ""}`)
console.log(`${task} 写死颜色 页面代码 ${result.colors.pages}，组件目录 ${result.colors.ui}`)
