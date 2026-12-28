/** What the site, the .md files, llms.txt and the Skill are generated from. Not shipped to users. */
export type Text = { en: string; zh: string }
export type Knob =
  | { prop: string; kind: "choice"; options: string[]; default: string; label: Text }
  | { prop: string; kind: "toggle"; default: boolean; label: Text }
  | { prop: string; kind: "range"; min: number; max: number; step: number; unit?: string; default: number; label: Text }
  | { prop: string; kind: "text"; default: string; label: Text }
export interface Meta {
  name: string
  title: Text
  /** What it is, how it is used, what happens. One sentence that can be checked. */
  summary: Text
  /** Which shelf it stands on. The names are in site/src/lib/registry.ts. */
  group: "control" | "enter" | "show" | "arrange" | "finish" | "agent" | "page"
  /** shadcn/ui items it is built on. They install together with it. */
  requires: string[]
  /** Other holdfast-ui components it imports. */
  uses: string[]
  /** npm packages it imports, besides react. */
  npm: string[]
  whenToUse: Text[]
  /** Say what to use instead. */
  whenNotToUse: Text[]
  usage: string
  /** Every prop of the exported `<Name>Props`. `scripts/check-props.mjs` compares the names. */
  props: { of: string; items: { name: string; type: string; default?: string; description: Text }[] }[]
  keyboard: { keys: string; does: Text }[]
  reducedMotion: Text
  knobs: Knob[]
  /** Where the idea came from, when it came from somewhere. */
  credits: { name: string; url: string; note: Text }[]
  changelog: { version: string; date: string; note: Text }[]
}
