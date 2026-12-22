#!/usr/bin/env node
// Gives a sample app its own node_modules made of links to an existing install,
// so nothing has to be installed into the shared one.
//   node link.mjs <app-dir> <main node_modules> [extra node_modules]
// Packages from the extra folder are copied, so that they resolve React from the app.
import fs from "node:fs"
import path from "node:path"

const [app, main, extra] = process.argv.slice(2)
if (!app || !main) throw new Error("usage: node link.mjs <app-dir> <main node_modules> [extra node_modules]")

const target = path.resolve(app, "node_modules")
fs.rmSync(target, { recursive: true, force: true })
fs.mkdirSync(target, { recursive: true })

const list = (root) =>
  fs.readdirSync(root).flatMap((name) => {
    if (name === ".bin") return [name]
    if (name.startsWith(".")) return []
    return name.startsWith("@") ? fs.readdirSync(path.join(root, name)).map((sub) => `${name}/${sub}`) : [name]
  })

const wanted = JSON.parse(fs.readFileSync(path.resolve(app, "package.json"), "utf8"))
const needsExtra = "radix-ui" in (wanted.dependencies ?? {})
if (needsExtra && !extra) throw new Error("this app needs radix-ui: pass the extra node_modules folder")

const copied = new Set()
if (needsExtra) {
  for (const name of list(path.resolve(extra))) {
    // radix-ui brings its own dependencies; take those too when the main install does not have them.
    const radix = name === "radix-ui" || name.startsWith("@radix-ui/")
    if (name === ".bin" || (!radix && fs.existsSync(path.join(main, name)))) continue
    fs.cpSync(path.join(extra, name), path.join(target, name), { recursive: true, dereference: true })
    copied.add(name)
  }
}
for (const name of list(path.resolve(main))) {
  if (copied.has(name)) continue
  fs.mkdirSync(path.dirname(path.join(target, name)), { recursive: true })
  fs.symlinkSync(fs.realpathSync(path.join(main, name)), path.join(target, name))
}
console.log(`linked ${app}`)
