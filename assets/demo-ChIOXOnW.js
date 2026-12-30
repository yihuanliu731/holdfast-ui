const e=`import * as React from "react"

import { ColorField, ColorPicker } from "@/registry/base-nova/components/holdfast-ui/color-picker"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { Button } from "@/registry/base-nova/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/base-nova/ui/tooltip"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
// holdfast-ui-ignore H1: the colours to choose from
const palette = [["#0f172a", "Ink", "墨"], ["#2b7fff", "Lake", "湖蓝"], ["#0e9f6e", "Moss", "苔绿"], ["#f5b81f", "Loquat", "枇杷黄"], ["#ef5b3c", "Persimmon", "柿子红"], ["#d6457f", "Peony", "牡丹"], ["#8a6f5a", "Clay", "陶土"], ["#f3efe6", "Rice paper", "宣纸"]] as const

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ alpha = false, contrast = true, disabled = false }: { alpha?: boolean; contrast?: boolean; disabled?: boolean }) {
  const t = useT()
  const presets = palette.map(([value, en, zh]) => ({ value, label: t(en, zh) }))
  const [colour, setColour] = React.useState<string>(palette[1][0])
  const [paper, setPaper] = React.useState<string>(palette[7][0])
  return (
    <div className="flex w-full flex-wrap items-start gap-8">
      <ColorPicker label={t("Cover", "封面颜色")} value={colour} onValueChange={setColour} {...{ presets, alpha, contrast, disabled }} />
      <div className="flex w-52 flex-col gap-4">
        {/* A book cover: a sun over water. */}
        <div className="relative aspect-[3/4] w-full overflow-clip rounded-lg shadow-lg ring-1 ring-foreground/8" style={{ background: paper }}>
          <div className="absolute top-1/8 left-1/2 aspect-square w-3/5 -translate-x-1/2 rounded-full" style={{ background: colour }} />
          {[12, 20, 32, 48, 72, 100].map((strength, i) => <div key={strength} className="absolute inset-x-0" style={{ background: colour, opacity: strength / 100, top: \`\${52 + i * 8}%\`, height: "8.2%" }} />)}
        </div>
        <ColorField label={t("Paper", "纸张颜色")} value={paper} onValueChange={setPaper} {...{ presets, disabled }} />
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  // holdfast-ui-ignore H1: as many as a brand ever has
  const many = Array.from({ length: 30 }, (_, i) => ({ value: \`#\${((i * 8 + 10) * 65793).toString(16).padStart(6, "0")}\`, label: t(\`Grey number \${i + 1} of the long, long palette\`, \`很长很长的色板里第 \${i + 1} 个灰\`) }))
  return (
    <div className="flex w-full flex-wrap items-start gap-8">
      <ColorPicker label={t("Shadow", "阴影颜色")} alpha presets={many} defaultValue={palette[4][0] + "80"} />
      <ColorPicker label={t("Not now", "暂不可用")} defaultValue={palette[3][0]} disabled />
      <FormRow label={t("The colour of the longest name that anybody has ever given to a colour", "有人给一个颜色起过的最长最长最长的名字")} error={t("Too close to the background.", "和背景太接近了。")}>
        {(control) => <ColorField {...control} label={t("Colour", "颜色")} alpha defaultValue={palette[7][0] + "0d"} />}
      </FormRow>
    </div>
  )
}

// holdfast-ui-ignore H1: colours the tests can count with
const blue = "#4080c0", green = "#40c080", pair = [{ value: "#ffcc00", label: "Yellow" }, { value: "#000000", label: "Black" }]

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  one: () => {
    const [value, setValue] = React.useState<string>(blue)
    const [log, setLog] = React.useState<string[]>([])
    return (
      <div className="flex w-full flex-col gap-3">
        <ColorPicker label="Accent" alpha presets={pair} value={value} onValueChange={setValue} onValueCommitted={(v) => setLog((l) => [...l, v])} />
        <output data-testid="value">{value}</output>
        <output data-testid="saved">{log.join(",")}</output>
        <Button variant="outline" onClick={() => setValue(green)}>Change it from outside</Button>
      </div>
    )
  },
  // The page takes no other colour.
  refused: () => {
    const [log, setLog] = React.useState<string[]>([])
    return (
      <div className="flex w-full flex-col gap-3">
        <ColorPicker label="Accent" presets={pair} value={blue} onValueChange={() => {}} onValueCommitted={(v) => setLog((l) => [...l, v])} />
        <output data-testid="saved">{log.join(",")}</output>
      </div>
    )
  },
  form: () => (
    <div className="flex w-full flex-wrap items-start gap-8">
      <FormRow label="Paper" hint="Behind the text." error="Too close to the text." required>{(control) => <ColorField {...control} name="paper" defaultValue={blue} />}</FormRow>
      <FormRow label="Accent" hint="Links and buttons." error="Too close to the paper." required>{(control) => <ColorPicker {...control} name="accent" defaultValue={blue} />}</FormRow>
    </div>
  ),
  tip: () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<ColorField label="Accent" defaultValue={blue} />} />
        <TooltipContent>For links and buttons</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
  field: () => {
    const [value, setValue] = React.useState<string>(blue)
    return (
      <div className="flex w-full flex-col items-start gap-3">
        <ColorField label="Accent" value={value} onValueChange={setValue} />
        <output data-testid="value">{value}</output>
      </div>
    )
  },
}
`;export{e as default};
