// A small CSS reader: enough to know each declaration, its selectors and its line.
import { colourRule, literalColour, motionRule, removesOutline, scaleRule, shorthandMs, splitClass, transitionsAll, durationMs } from "./classes.mjs"

function parse(text) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
  const blocks = [], open = []
  let buffer = "", line = 1, startLine = 1, quote = "", depth = 0
  const flush = () => {
    const value = buffer.trim(), block = open.at(-1)
    buffer = ""
    if (!value) return
    if (value.startsWith("@apply")) return void block?.applies.push({ value: value.slice(6).trim(), line: startLine })
    const colon = value.indexOf(":")
    if (block && colon > 0) block.declarations.push({ property: value.slice(0, colon).trim().toLowerCase(), value: value.slice(colon + 1).replace(/!important/, "").trim(), line: startLine })
  }
  for (const c of clean) {
    if (c === "\n") line++
    if (!buffer.trim()) startLine = line
    if (quote) { if (c === quote) quote = "" }
    else if (c === '"' || c === "'") quote = c
    else if (c === "(") depth++
    else if (c === ")") depth--
    else if (c === "{") {
      const block = { selector: buffer.trim(), parents: open.map((b) => b.selector), declarations: [], applies: [] }
      blocks.push(block)
      open.push(block)
      buffer = ""
      continue
    } else if (c === "}" || (c === ";" && depth === 0)) {
      flush()
      if (c === "}") open.pop()
      continue
    }
    buffer += c
  }
  return blocks
}

/** Where theme variables are defined, a literal colour is the point. */
const definesTheme = (block) => [...block.parents, block.selector].some((s) => /:root|:host|@theme|\.dark\b|\.light\b|\[data-theme|^html\b/.test(s))
const colourProperty = /^(?:--|color$|background|border|outline|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|column-rule|text-decoration|stop-color|flood-color)/

export function checkCss(text, scale, report) {
  const blocks = parse(text)
  const focusStyled = new Set()
  for (const block of blocks) {
    if (!/:focus/.test(block.selector)) continue
    if (block.declarations.some((d) => /^(?:outline|box-shadow|border|background)/.test(d.property) && !/^(?:none|0(px)?)$/.test(d.value))) for (const part of block.selector.split(",")) focusStyled.add(part.replace(/:focus(-visible|-within)?/g, "").trim())
  }
  for (const block of blocks) {
    const at = (rule, line, value) => report({ rule, line, column: 1, value, context: block.selector })
    for (const { property, value, line } of block.declarations) {
      const shown = `${property}: ${value}`
      if (property.startsWith("--") && definesTheme(block)) continue
      if (colourProperty.test(property) && literalColour(value, !property.startsWith("--"))) at("H1", line, shown)
      if ((property === "transition" && transitionsAll(value)) || (property === "transition-property" && /\ball\b/.test(value))) at("H13", line, shown)
      const long =
        ((property === "transition" || property === "animation") && !/infinite/.test(value) && shorthandMs(value) > 500) ||
        (property === "transition-duration" && value.split(",").some((v) => durationMs(v) > 500))
      if (long) at("H14", line, shown)
      if (/^outline(-style|-width)?$/.test(property) && /^(?:none|0(px)?)$/.test(value)) {
        const replaced = block.declarations.some((d) => /^(?:box-shadow|border|background)/.test(d.property) && !/^(?:none|0(px)?)$/.test(d.value))
        const covered = block.selector.split(",").every((part) => focusStyled.has(part.replace(/:focus(-visible|-within)?/g, "").trim()))
        if (!replaced && !covered) at("H12", line, shown)
      }
    }
    for (const { value, line } of block.applies) {
      for (const token of value.split(/\s+/)) {
        const { name } = splitClass(token)
        const rule = colourRule(name) ?? motionRule(name) ?? scaleRule(name, scale)
        if (rule) at(rule, line, token)
        if (removesOutline(name) && !/focus/.test(value)) at("H12", line, token)
      }
    }
  }
}
