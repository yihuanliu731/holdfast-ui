// The usage snippet with the knobs written into it.
import type { ComponentData } from "../lib/registry"
import type { Values } from "./example"

const attribute = (name: string, value: Values[string]) =>
  typeof value === "string" ? `${name}=${JSON.stringify(value)}` : value === true ? name : `${name}={${value}}`

export function usageFor({ meta, demoSource }: ComponentData, values: Values) {
  // Names the Playground takes for itself are settings of the example, not props.
  const own = /function Playground\(\s*\{([^}]*?)\.\.\./.exec(demoSource ?? "")?.[1] ?? ""
  const real = new Set(meta.props.flatMap((group) => group.items.map((p) => p.name)))
  const changed = meta.knobs.filter((knob) => values[knob.prop] !== knob.default)
  const example = changed.filter((knob) => !real.has(knob.prop) && new RegExp(`(^|[,\\s])${knob.prop}\\b`).test(own))
  const props = changed.filter((knob) => !example.includes(knob))
  let code = meta.usage
  const tag = meta.props[0]?.of
  const open = tag ? new RegExp(`<${tag}(?=[\\s/>])`) : undefined
  // Some snippets use another export. Then there is no element to write on.
  const written = open?.test(code) ? props : []
  if (written.length) {
    const [before, ...after] = code.split(open!)
    // A knob replaces what the snippet already says about that prop.
    after[0] = written.reduce((text, knob) => text.replace(new RegExp(`\\s${knob.prop}=(\\{[^{}]*\\}|"[^"]*")`), ""), after[0])
    code = `${before}<${tag} ${written.map((knob) => attribute(knob.prop, values[knob.prop])).join(" ")}${after.join(`<${tag}`)}`
  }
  const rest = [...props.filter((knob) => !written.includes(knob)), ...example]
  if (rest.length) code += `\n\n// ${rest.map((knob) => attribute(knob.prop, values[knob.prop])).join(" ")}: set on the example above`
  return code
}
