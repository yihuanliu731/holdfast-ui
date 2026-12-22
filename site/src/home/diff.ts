// What changed between two versions of the button, read from the sources, so the
// words on the page cannot drift from the code under them.
const ENTRY = /^\s*(?:"?([\w-]+)"?):\s*"((?:\\.|[^"\\])*)"/gm

function classes(source: string) {
  const out = new Map<string, string[]>()
  const base = /cva\(\s*"((?:\\.|[^"\\])*)"/.exec(source)
  if (base) out.set("base", base[1].split(/\s+/))
  const variants = source.slice(source.indexOf("variants:"), source.indexOf("defaultVariants"))
  for (const [, key, value] of variants.matchAll(ENTRY)) out.set(key, value.split(/\s+/))
  return out
}

const stem = (name: string) => name.slice(0, name.lastIndexOf("-"))

export function compare(before: string, after: string) {
  const [a, b] = [classes(before), classes(after)]
  const swaps = new Set<string>()
  let reordered = 0
  for (const [key, old] of a) {
    const now = b.get(key)
    if (!now) continue
    const gone = old.filter((c) => !now.includes(c))
    const added = now.filter((c) => !old.includes(c))
    for (const from of gone) {
      const to = added.find((c) => stem(c) === stem(from))
      if (to) swaps.add(`${from} → ${to}`)
    }
    if (!gone.length && !added.length && old.join(" ") !== now.join(" ")) reordered++
  }
  const imports = [...after.matchAll(/^import .* from "([^"]+)"/gm)].map((m) => m[1]).filter((from) => !before.includes(`from "${from}"`))
  return { swaps: [...swaps], added: [...b.keys()].filter((key) => !a.has(key)), reordered, imports }
}
