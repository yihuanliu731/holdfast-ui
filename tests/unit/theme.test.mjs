import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { test } from "node:test"
import { composite, contrast } from "../../cli/color.mjs"
import { checkTheme, makeTheme, runTheme, themeCss } from "../../cli/theme.mjs"
import tokens from "../../design/tokens.json" with { type: "json" }

// A fixed seed, so a failure can be reproduced.
let seed = 20261223
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
const randomColors = Array.from({ length: 200 }, () => "#" + Math.floor(random() * 0x1000000).toString(16).padStart(6, "0"))
const hard = { yellow: "#facc15", "pale green": "#a7f3d0", "near white": "#f5f5f5", white: "#ffffff", "near black": "#0a0a0a", black: "#000000", "pure red": "#ff0000", "pure blue": "#0000ff", "pure green": "#00ff00", "mid grey": "#777777" }

function assertReadable(accent) {
  const theme = makeTheme(accent, tokens)
  const result = checkTheme(themeCss(theme))
  assert.deepEqual(result.failures, [], accent)
  assert.deepEqual(result.unreadable, [], accent)
  for (const mode of ["light", "dark"]) {
    const v = theme[mode]
    assert.deepEqual(Object.keys(v).sort(), Object.keys(tokens[mode]).sort(), accent)
    for (const surface of ["background", "card", "popover"]) {
      assert.ok(contrast(v.primary, v[surface]) >= 4.5, `${accent} ${mode} primary on ${surface}`)
      assert.ok(contrast(v.ring, v[surface]) >= 3, `${accent} ${mode} ring on ${surface}`)
    }
    assert.ok(contrast(v["primary-foreground"], v.primary) >= 4.5, `${accent} ${mode} primary-foreground`)
    for (const status of ["success", "warning", "info", "destructive"]) assert.equal(v[status], tokens[mode][status], `${accent} ${mode} ${status} unchanged`)
  }
}

for (const [name, accent] of Object.entries(hard)) test(`every pair passes with a ${name} accent`, () => assertReadable(accent))

test("every pair passes with 200 random accents", () => randomColors.forEach(assertReadable))

test("the shipped tokens pass their own check", () => {
  const result = checkTheme(themeCss(tokens))
  assert.deepEqual(result.failures, [])
  assert.ok(result.pairs.length > 70)
})

test("status tags stay readable on their own tint, over page, card and popover", () => {
  for (const [mode, share] of [["light", 0.1], ["dark", 0.15]]) {
    const v = tokens[mode]
    for (const under of ["background", "card", "popover"]) for (const status of ["success", "warning", "info", "destructive"]) {
      assert.ok(contrast(v[status], composite(v[status], share, v[under])) >= 4.5, `${mode} ${status} over ${under}`)
    }
  }
})

test("status tags stay readable on a tray as well, whatever colour the accent gives it", () => {
  // The grounds of `status-tag`, and how much of them there is.
  const grounds = { success: ["success-vivid", 0.12], warning: ["warning-vivid", 0.14], info: ["info-vivid", 0.1], destructive: ["destructive", 0.08] }
  for (const accent of ["#18181b", "#5b45ff", ...Object.values(hard), ...randomColors]) {
    const theme = makeTheme(accent, tokens)
    for (const mode of ["light", "dark"]) for (const under of ["secondary", "muted", "card"]) for (const [status, [ground, share]] of Object.entries(grounds)) {
      const v = theme[mode]
      assert.ok(contrast(v[status], composite(v[ground], share, v[under])) >= 4.5, `${accent} ${mode} ${status} on ${under}`)
    }
  }
})

test("leaves an accent alone when it already passes, and says nothing", () => {
  const theme = makeTheme(tokens.light.primary, tokens)
  assert.deepEqual(theme, { light: tokens.light, dark: tokens.dark, notes: [] })
  const blue = makeTheme("#1d4ed8", tokens)
  assert.equal(blue.light.primary, "#1d4ed8")
  assert.deepEqual(blue.notes.filter((n) => n.mode === "light" && n.kind === "adjusted"), [])
})

test("says what it changed, from what to what, and why", () => {
  const theme = makeTheme("#facc15", tokens)
  const note = theme.notes.find((n) => n.mode === "light" && n.token === "primary")
  assert.equal(note.from, "#facc15")
  assert.equal(note.to, theme.light.primary)
  assert.match(note.message, /1\.\d\d:1.*4\.5:1.*now has 4\.\d\d:1/)
  assert.equal(theme.dark.primary, "#facc15")
})

test("warns when the accent is hard to tell from a status colour", () => {
  const close = (accent) => makeTheme(accent, tokens).notes.filter((n) => n.kind === "close").map((n) => n.token)
  assert.ok(close(tokens.light.destructive).includes("destructive"))
  assert.ok(close(tokens.light.success).includes("success"))
  assert.deepEqual(close(tokens.light.primary), [])
  assert.deepEqual(close("#7c3aed"), [])
})

test("washes the soft surfaces with a colourful accent, and leaves them alone for a grey one", () => {
  const spread = (hex) => { const c = hex.slice(1).match(/../g).map((x) => parseInt(x, 16)); return Math.max(...c) - Math.min(...c) }
  const purple = makeTheme("#7c3aed", tokens)
  for (const mode of ["light", "dark"]) {
    assert.ok(spread(purple[mode].accent) > 12, "the selected item shows the hue")
    assert.ok(spread(purple[mode].muted) > spread(tokens[mode].muted), "large grounds take a little")
    assert.equal(purple[mode].background, tokens[mode].background)
  }
  assert.equal(makeTheme("#777777", tokens).light.accent, tokens.light.accent)
})

test("takes the accent in any common notation, and refuses what is not a solid colour", () => {
  assert.equal(makeTheme("0f5f6e").light.primary, "#0f5f6e")
  assert.equal(makeTheme("rgb(15, 95, 110)").light.primary, "#0f5f6e")
  for (const bad of ["teal-ish", "", "#0f5f6e80"]) assert.throws(() => makeTheme(bad), /Not a solid colour/)
})

test("reads :root and .dark in all formats, however they are nested", () => {
  const result = checkTheme(`
    /* :root { --background: #000 } */
    @import "tailwindcss";
    @theme inline { --color-background: var(--background); }
    @layer base {
      :root { --background: 0 0% 100%; --foreground: 222.2 84% 4.9%; --brand: oklch(0.45 0.1 250);
        --primary: var(--brand); --primary-foreground: rgb(255 255 255); --card: #fff; --card-foreground: #bbbbbb }
      .dark { --background: 222.2 84% 4.9%; --foreground: hsl(210, 40%, 98%); }
    }
    body { --background: #123456; content: "}" }
  `)
  const get = (mode, fg, bg) => result.pairs.find((p) => p.mode === mode && p.foreground === fg && p.background === bg)
  assert.ok(get("light", "foreground", "background").ratio > 19)
  assert.ok(get("light", "primary-foreground", "primary").pass)
  assert.ok(get("dark", "foreground", "background").pass)
  // Not redefined in .dark, so inherited: dark brand text on a dark page fails.
  assert.equal(get("dark", "primary", "background").pass, false)
  assert.equal(get("light", "card-foreground", "card").pass, false)
  assert.ok(result.failures.every((p) => p.ratio < p.min))
  assert.equal(result.ok, false)
})

test("treats a media query for dark as the dark theme, and composites translucent colours", () => {
  const result = checkTheme(`:root { --background: #fff; --foreground: rgb(0 0 0 / 20%) }
    @media (prefers-color-scheme: dark) { :root { --background: #000; --foreground: #fff } }`)
  assert.deepEqual(result.failures.map((p) => p.mode), ["light"])
  assert.equal(result.pairs.length, 2)
})

test("reports values it cannot read, and never passes an empty file", () => {
  const result = checkTheme(":root { --background: #fff; --foreground: color-mix(in oklab, red, blue) }")
  assert.equal(result.unreadable[0].token, "foreground")
  assert.equal(result.ok, false)
  assert.equal(checkTheme("body { color: red }").ok, false)
})

test("the command prints a stylesheet, checks one, and sets the exit code", async () => {
  const run = async (args, cwd) => {
    const out = [], err = []
    const code = await runTheme(args, { out: (t) => out.push(t), err: (t) => err.push(t), cwd })
    return { code, out: out.join("\n"), err: err.join("\n") }
  }
  const made = await run(["#facc15"])
  assert.equal(made.code, 0)
  assert.match(made.out, /^\/\*.*\*\/\n@theme inline[\s\S]*:root \{[\s\S]*\.dark \{/)
  assert.match(made.err, /--primary #facc15 →/)

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "theme-"))
  try {
    fs.writeFileSync(path.join(dir, "good.css"), made.out)
    fs.writeFileSync(path.join(dir, "bad.css"), ":root { --background: #fff; --foreground: #ccc }")
    assert.equal((await run(["--check", "good.css"], dir)).code, 0)
    const bad = await run(["--check", "bad.css"], dir)
    assert.equal(bad.code, 1)
    assert.match(bad.out, /FAIL.*--foreground on background/)
    assert.equal(JSON.parse((await run(["--check", "bad.css", "--json"], dir)).out).ok, false)
    assert.equal((await run(["--check", "missing.css"], dir)).code, 2)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  assert.equal((await run([])).code, 2)
  assert.equal((await run(["nonsense"])).code, 2)
  assert.equal((await run(["#000", "--wat"])).code, 2)
})
