import assert from "node:assert/strict"
import { test } from "node:test"
import { composite, contrast, distance, hexToOklch, oklchToHex, parseColor, parseHex, toHex } from "../../cli/color.mjs"

const hex = (text) => toHex(parseColor(text).rgb)

test("reads every colour form a theme file may use", () => {
  for (const red of ["#f00", "#ff0000", "rgb(255, 0, 0)", "rgb(100% 0% 0%)", "hsl(0, 100%, 50%)", "hsl(0deg 100% 50%)", "hsl(1turn 100% 50%)", "0 100% 50%", "oklch(0.628 0.2577 29.23)", "oklch(62.8% 0.2577 29.23)"]) {
    assert.equal(hex(red), "#ff0000", red)
  }
  assert.equal(hex("222.2 47.4% 11.2%"), "#0f172a")
  assert.equal(hex("oklch(1 0 0)"), "#ffffff")
  assert.equal(hex("oklch(0.145 0 none)"), "#0a0a0a")
})

test("keeps the alpha of translucent colours", () => {
  assert.equal(parseColor("oklch(1 0 0 / 10%)").alpha, 0.1)
  assert.equal(parseColor("rgba(0, 0, 0, 0.5)").alpha, 0.5)
  assert.equal(parseColor("#00000080").alpha, 128 / 255)
  assert.equal(composite("#ffffff", 0.5, "#000000"), "#808080")
})

test("answers null for things that are not colours", () => {
  for (const text of ["", "0.5rem", "1 2 3", "#12", "var(--x)", "calc(1px)", "rgb(a, b, c)"]) assert.equal(parseColor(text), null, text)
})

test("measures contrast as WCAG does", () => {
  assert.equal(contrast("#000000", "#ffffff"), 21)
  assert.equal(contrast("#777777", "#777777"), 1)
  assert.ok(Math.abs(contrast("#767676", "#ffffff") - 4.54) < 0.01)
})

test("goes to OKLCH and back without drifting", () => {
  for (const color of ["#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff", "#0f5f6e", "#facc15"]) {
    const back = parseHex(oklchToHex(hexToOklch(color)))
    parseHex(color).forEach((value, i) => assert.ok(Math.abs(value - back[i]) <= 1 / 255, color))
  }
  assert.equal(distance("#123456", "#123456"), 0)
})
