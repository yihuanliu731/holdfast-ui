import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { fingerprint, merge } from "../../cli/merge.mjs"

const clean = (b, m, t, want) => { const r = merge(b, m, t); assert.deepEqual(r.conflicts, [], JSON.stringify(r.conflicts)); assert.equal(r.text, want); return r }
const stops = (b, m, t) => { const r = merge(b, m, t); assert.ok(r.conflicts.length, `expected a conflict, got:\n${r.text}`); return r }

describe("class names", () => {
  it("keeps both when you and they changed different things on one line", () => clean('const a = cn("p-2 rounded-md flex")', 'const a = cn("p-2 rounded-xl flex")', 'const a = cn("p-2 rounded-md flex gap-1")', 'const a = cn("p-2 rounded-xl flex gap-1")'))
  it("does not touch your file when they only changed the order", () => { const mine = 'const a = cn("p-2 rounded-xl flex")'; const r = merge('const a = cn("p-2 rounded-md flex")', mine, 'const a = cn("flex rounded-md p-2")'); assert.equal(r.text, mine); assert.equal(r.how, "yours") })
  it("follows their order when there is something to merge", () => clean('const a = cn("p-2 rounded-md flex")', 'const a = cn("p-2 rounded-xl flex")', 'const a = cn("flex rounded-md p-2 gap-1")', 'const a = cn("flex rounded-xl p-2 gap-1")'))
  it("does not mix a class up with its md: version", () => clean('const a = cn("p-2 rounded-md")', 'const a = cn("p-2 rounded-xl")', 'const a = cn("p-2 rounded-md md:rounded-lg")', 'const a = cn("p-2 rounded-xl md:rounded-lg")'))
  it("stops when both set the same thing differently", () => stops('const a = cn("p-2 rounded-md")', 'const a = cn("p-2 rounded-xl")', 'const a = cn("p-2 rounded-2xl")'))
  it("sees that h-11 and size-9 set the same thing", () => stops('const a = cn("h-9 flex")', 'const a = cn("h-11 flex")', 'const a = cn("size-9 flex")'))
  it("stops when you removed what they changed", () => stops('const a = cn("p-2 shadow-xs")', 'const a = cn("p-2")', 'const a = cn("p-2 shadow-sm")'))
  it("stops when they removed what you changed", () => stops('const a = cn("p-2 shadow-xs")', 'const a = cn("p-2 shadow-lg")', 'const a = cn("p-2")'))
  it("follows a new variant that looks the same and comes first", () => {
    const v = (rows) => `const x = cva("flex", {\n  variants: {\n    variant: {\n${rows}\n    },\n  },\n})`
    clean(v('      default: "h-9 px-4 bg-primary rounded-md",'), v('      default: "h-9 px-4 bg-primary rounded-md shadow-md",'), v('      brand: "h-9 px-4 bg-primary rounded-md",\n      default: "h-9 px-4 bg-primary/90 rounded-md",'), v('      brand: "h-9 px-4 bg-primary rounded-md",\n      default: "h-9 px-4 bg-primary/90 rounded-md shadow-md",'))
  })
  it("knows a named line even when all its classes changed", () => {
    const v = (rows) => `const x = cva("", { variants: { size: {\n${rows}\n} } })`
    clean(v('  icon: "size-9",'), v('  icon: "size-11",'), v('  icon: "size-9",\n  "icon-xs": "size-6",'), v('  icon: "size-11",\n  "icon-xs": "size-6",'))
  })
  it("works with single quotes", () => clean("const a = cn('p-2 rounded-md flex')", "const a = cn('p-2 rounded-xl flex')", "const a = cn('p-2 rounded-md flex gap-1')", "const a = cn('p-2 rounded-xl flex gap-1')"))
  it("mentions it when a new variant overrules your base", () => {
    const v = (base, rows) => `const x = cva("${base}", {\n  variants: {\n    size: {\n${rows}\n    },\n  },\n})`
    const r = merge(v("flex h-9", '      default: "px-2",'), v("flex h-12", '      default: "px-2",'), v("flex h-9", '      default: "px-2",\n      sm: "h-7 px-1",'))
    assert.deepEqual(r.conflicts, [])
    assert.match(r.notes[0], /h-12.*h-7/)
  })
})

describe("everything that is not a class", () => {
  it("never blends sentences", () => stops('const a = <p>{"delete the file from the server"}</p>', 'const a = <p>{"delete the file from the shared server"}</p>', 'const a = <p>{"delete that file from the server"}</p>'))
  it("does not take a hyphenated sentence in a prop for classes", () => stops('const a = <A label="built-in on-screen help" />', 'const a = <A label="built-in on-screen hints" />', 'const a = <A label="built-in in-page help" />'))
  it("keeps variant names out of it", () => stops('const x = cva("", { defaultVariants: { size: "sm" } })', 'const x = cva("", { defaultVariants: { size: "lg" } })', 'const x = cva("", { defaultVariants: { size: "md" } })'))
  it("stops when both add the same name", () => stops('const o = {\n  lg: "h-10",\n}', 'const o = {\n  lg: "h-10",\n  xl: "h-12",\n}', 'const o = {\n  lg: "h-10",\n  xl: "h-14",\n}'))
  it("stops when the same name arrives from two places", () => stops('const o = {\n  a: 1,\n  b: 2,\n  c: 3,\n}', 'const o = {\n  xl: 9,\n  a: 1,\n  b: 2,\n  c: 3,\n}', 'const o = {\n  a: 1,\n  b: 2,\n  c: 3,\n  xl: 8,\n}'))
  it("stops when you deleted a block they edited", () => stops('function A() {\n  return (\n    <div>\n      <B className="p-2 flex" />\n      <C />\n    </div>\n  )\n}', 'function A() {\n  return (\n    <div>\n      <C />\n    </div>\n  )\n}', 'function A() {\n  return (\n    <div>\n      <B className="p-2 flex gap-1" />\n      <C />\n    </div>\n  )\n}'))
})

describe("imports", () => {
  it("merges them as a set and drops what is no longer used", () => clean('import * as React from "react"\nimport { Slot } from "slot"\n\nconst a = <Slot className="p-2 flex" />', 'import { Slot } from "slot"\nimport * as React from "react"\nimport { X } from "x"\n\nconst a = <Slot className="p-3 flex" />\nconst b = <X />', 'import * as React from "react"\nimport { Slot } from "radix"\n\nconst a = <Slot className="p-2 flex gap-1" />', 'import * as React from "react"\nimport { Slot } from "radix"\nimport { X } from "x"\n\nconst a = <Slot className="p-3 flex gap-1" />\nconst b = <X />') )
  it("keeps your own cn", () => { const r = merge('import { cn } from "@/lib/utils"\n\nconst a = cn("p-2 flex")', 'import { cn } from "@/lib/utils"\n\nconst a = cn("p-3 flex")', 'import { cn } from "cn"\n\nconst a = cn("p-2 flex gap-1")'); assert.deepEqual(r.conflicts, []); assert.match(r.text, /from "@\/lib\/utils"/) })
  it("leaves commented imports alone instead of losing names", () => { const r = merge('import {\n  a, // keep\n  b,\n} from "x"\n\ny(a, b)\nconst c = cn("p-2")', 'import {\n  a, // keep\n  b,\n} from "x"\n\ny(a, b)\nconst c = cn("p-3")', 'import {\n  a, // keep\n  b,\n} from "x"\n\ny(a, b)\nconst c = cn("p-2 flex")'); assert.deepEqual(r.conflicts, []); assert.match(r.text, /a, \/\/ keep\n {2}b,/) })
})

describe("your edits stay in place", () => {
  it("stops when what you removed comes back on a look-alike", () => stops('function D() {\n  return <Close className="absolute top-4 right-4 opacity-70" />\n}', 'function D() {\n  return <Close className="absolute top-4 right-4" />\n}', 'function D() {\n  return <Overlay className="absolute top-4 right-4 opacity-70 z-50" />\n}'))
  it("stops when the element you changed is gone", () => stops('function D() {\n  return (\n    <A>\n      <Close className="absolute top-4" />\n      <Title className="text-sm" />\n    </A>\n  )\n}', 'function D() {\n  return (\n    <A>\n      <Close className="absolute top-4 hidden" />\n      <Title className="text-sm" />\n    </A>\n  )\n}', 'function D() {\n  return (\n    <A>\n      <Title className="text-sm font-medium" />\n    </A>\n  )\n}'))
})

describe("one-sided changes", () => {
  const b = 'import { cn } from "cn"\n\nexport const a = cn("p-2 flex")\n'
  it("returns your file byte for byte when they changed nothing", () => { const mine = "import { cn } from 'cn';\r\n\r\nexport const a = cn('p-3 flex');\r\n"; assert.equal(merge(b, mine, b).text, mine) })
  it("returns theirs when you changed nothing but the formatting", () => { const r = merge(b, "import { cn } from 'cn';\n\nexport const a = cn('flex p-2');\n", b.replace("p-2", "p-2 gap-1")); assert.equal(r.how, "theirs") })
  it("does not call the stray use client line a change", () => { assert.equal(merge(`"use client"\n\n${b}`, b, b.replace("p-2", "p-4")).text, b.replace("p-2", "p-4")); assert.equal(fingerprint(`"use client"\n\n${b}`), fingerprint(b)) })
  it("gives the same answer when run again", () => { const m = b.replace("p-2", "p-3"), t = b.replace("flex", "flex gap-1"), once = merge(b, m, t).text; assert.equal(merge(t, once, t).text, once) })
  it("keeps Windows line endings", () => { const w = (s) => s.replace(/\n/g, "\r\n"); assert.equal(merge(b, w(b.replace("p-2", "p-3")), b.replace("flex", "flex gap-1")).text, w('import { cn } from "cn"\n\nexport const a = cn("p-3 flex gap-1")\n')) })
})

describe("two elements that look the same", () => {
  const two = (a, b) => `function C() {\n  return (\n    <div>\n      <span className="${a[0]}">{${a[1]}}</span>\n      <span className="${b[0]}">{${b[1]}}</span>\n    </div>\n  )\n}\n`
  it("stops when upstream swapped them, instead of changing the wrong one", () => stops(two(["text-sm p-2", "label"], ["text-sm p-2", "hint"]), two(["text-sm p-9", "label"], ["text-sm p-2", "hint"]), two(["p-2 text-sm flex", "hint"], ["p-2 text-sm flex", "label"])))
  it("also when they only look much the same", () => stops(two(["text-sm p-2 mr-1", "label"], ["text-sm p-2 ml-1", "hint"]), two(["text-sm p-2 mr-1 font-bold", "label"], ["text-sm p-2 ml-1", "hint"]), two(["text-sm p-2 ml-1", "hint"], ["text-sm p-2 mr-1", "label"])))
  it("but not when upstream only changed what is inside", () => {
    const tall = (a, b) => two([a[0], "X"], [b[0], "Y"]).replace("{X}</span>", `\n        {${a[1]}}\n      </span>`).replace("{Y}</span>", `\n        {${b[1]}}\n      </span>`)
    const r = merge(tall(["text-sm p-2 mr-1", "label"], ["text-sm p-2 ml-1", "hint"]), tall(["text-sm p-2 mr-1 font-bold", "label"], ["text-sm p-2 ml-1", "hint"]), tall(["text-sm p-2 mr-1", "newLabel"], ["text-sm p-2 ml-1", "hint"])); assert.deepEqual(r.conflicts, []); assert.match(r.text, /font-bold[^>]*>\s*\{newLabel/)
  })
  it("goes on when they stayed where they were", () => { const r = merge(two(["text-sm p-2", "label"], ["text-sm p-2", "hint"]), two(["text-sm p-9", "label"], ["text-sm p-2", "hint"]), two(["p-2 text-sm flex", "label"], ["p-2 text-sm flex", "hint"])); assert.deepEqual(r.conflicts, []); assert.match(r.text, /p-9[^>]*>\{label/) })
})

describe("an element more or less", () => {
  const card = (...ps) => `function C() {\n  return (\n    <div>\n${ps.map((c, i) => `      <p className="${c}">\n        {t${i}}\n      </p>`).join("\n")}\n    </div>\n  )\n}\n`
  it("keeps the one you added, and your change next to it", () => { const r = merge(card("text-sm p-2", "text-xs p-4"), card("text-sm p-2", "text-xs p-9", "mine-only font-bold"), card("text-sm p-2 flex", "text-xs p-4")); assert.deepEqual(r.conflicts, []); assert.match(r.text, /text-sm p-2 flex/); assert.match(r.text, /p-9/); assert.match(r.text, /mine-only/) })
  it("stops when the one you changed is no longer there", () => { const r = merge(card("text-sm p-2", "text-xs p-4 grid"), card("text-sm p-2", "text-xs p-9 grid", "mine-only font-bold"), "function C() {\n  return null\n}\n"); assert.ok(r.conflicts.length) })
})

describe("what counts as unchanged", () => {
  const a = 'import { cn } from "cn"\nconst x = cn("a b", c)\nexport const P = () => <p title="One, two">Stop, now</p>\n'
  it("class order, line breaks, quotes and trailing commas do not matter", () => assert.equal(fingerprint(a, "x.tsx"), fingerprint("import { cn } from 'cn';\nconst x = cn(\n  'b a',\n  c,\n);\nexport const P = () => (<p title='One, two'>\n  Stop, now\n</p>);\n".replace("(<p", "<p").replace("</p>)", "</p>"), "x.tsx")))
  for (const [what, b] of Object.entries({ "a comma in a sentence": a.replace("Stop, now", "Stop now"), "a comma in a label": a.replace("One, two", "One two"), "a comment": a.replace("const x", "// mine\nconst x"), "a class": a.replace("a b", "a c"), "brackets": a.replace("c)", "(c, d))") })) it(`${what} does`, () => assert.notEqual(fingerprint(a, "x.tsx"), fingerprint(b, "x.tsx")))
})
