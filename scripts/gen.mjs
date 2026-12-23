// Everything that is derived from design/ and registry/. Run it after changing either.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (p) => fs.readFileSync(path.join(root, p), "utf8")
const write = (p, text) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), text) }

const tokens = JSON.parse(read("design/tokens.json"))
const block = (selector, vars, extra = "") => `${selector} {\n${extra}${Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`).join("\n")}\n}\n`
const added = ["success", "warning", "info"].flatMap((n) => [n, `${n}-foreground`, `${n}-vivid`])
export const themeCss = `/* holdfast-ui theme "${tokens.name}". Generated from design/tokens.json and design/look.css. */
@theme inline {
${added.map((n) => `  --color-${n}: var(--${n});`).join("\n")}
}

${block(":root", tokens.light, `  --radius: ${tokens.radius};\n`)}
${block(".dark", tokens.dark)}
${read("design/look.css")}`
export const touchCss = `/* 44 px targets and 16 px inputs on touch screens, for the shadcn/ui parts. Generated. */
@media (pointer: coarse) {
  /* A Button used as a trigger gets the trigger's data-slot, so buttons are found by their class. */
  :is([class~="group/button"], [data-slot="select-trigger"], [data-slot="input"], [data-slot="input-group"], [data-slot="tabs-trigger"], [data-slot="toggle"], [data-slot="select-item"], [data-slot="combobox-item"], [data-slot^="dropdown-menu-"][role^="menuitem"]) {
    min-height: 2.75rem;
  }
  :is([class~="group/button"], [data-slot="toggle"]) {
    min-width: 2.75rem;
  }
  :is(input, select, textarea):not([type="checkbox"], [type="radio"], [type="range"]) {
    font-size: 1rem;
  }
}
`
write("design/holdfast-ui.css", themeCss)
write("design/holdfast-touch.css", touchCss)
if (fs.existsSync(path.join(root, "scripts/gen-registry.mjs"))) await import("./gen-registry.mjs")
console.log("generated")
