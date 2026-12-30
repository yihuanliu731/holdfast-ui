const e=`import * as React from "react"

import { FineSlider } from "@/registry/base-nova/components/holdfast-ui/fine-slider"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ step = 1, ticks = 41, disabled = false }: { step?: number; ticks?: number; disabled?: boolean }) {
  const t = useT()
  const [radius, setRadius] = React.useState(24)
  const [turn, setTurn] = React.useState(-8)
  const [lift, setLift] = React.useState(0.4)
  return (
    <div className="grid w-full max-w-xl items-center gap-6 sm:grid-cols-[1fr_1.4fr]">
      <div className="grid h-48 place-items-center">
        <div className="size-32 bg-linear-to-br from-foreground/60 to-foreground" style={{ borderRadius: radius, rotate: \`\${turn}deg\`, boxShadow: \`0 \${lift * 40}px \${lift * 60}px \${lift * -14}px color-mix(in oklab, var(--foreground) \${Math.round(10 + lift * 30)}%, transparent)\` }} />
      </div>
      <div className="flex flex-col gap-2">
        <FineSlider label={t("Corners", "圆角")} unit="px" max={64} home={24} value={radius} onValueChange={setRadius} {...{ step, ticks, disabled }} />
        <FineSlider label={t("Turn", "旋转")} unit="°" min={-45} max={45} from={0} home={0} value={turn} onValueChange={setTurn} {...{ step, ticks, disabled }} />
        <FineSlider label={t("Lift", "浮起")} max={1} step={0.01} value={lift} onValueChange={setLift} {...{ ticks, disabled }} />
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <FineSlider label={t("The longest name that anybody has ever given to one single setting", "有人给一个设置起过的最长最长最长最长最长的名字")} min={-1000000} max={1000000} from={0} defaultValue={-734512} unit={t(" requests", " 次")} />
      <FineSlider label="Donaudampfschifffahrtsgesellschaft" step={0.001} max={1} defaultValue={0.333} />
      <FineSlider label={t("At its end", "到头了")} defaultValue={100} unit="%" />
      <FineSlider label={t("At its start", "在开头")} defaultValue={0} unit="%" />
      <FineSlider label={t("Not now", "暂不可用")} defaultValue={40} disabled />
    </div>
  )
}

/** Shows what has been taken and what has been saved. \`most\` is as far as the page goes along. */
function Watched({ most = Infinity }: { most?: number }) {
  const [log, setLog] = React.useState<string[]>([])
  const [value, setValue] = React.useState(40)
  return (
    <div className="flex w-full max-w-80 flex-col items-start gap-3">
      <Button variant="outline" onClick={() => setValue(70)}>Change it from outside</Button>
      <FineSlider label="Opacity" unit="%" home={50} value={value} onValueChange={(n) => { if (n <= most) setValue(n) }} onValueCommitted={(n) => setLog((l) => [...l, String(n)])} />
      <output data-testid="value">{value}</output>
      <output data-testid="saved">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  one: () => <Watched />,
  // The page takes nothing above 60.
  refused: () => <Watched most={60} />,
  form: () => (
    <div className="w-full max-w-80">
      <FormRow label="Loudness" hint="For everybody in the room." error="Above 80 the neighbours can hear it." required>{(control) => <FineSlider {...control} unit="%" defaultValue={90} name="loudness" />}</FormRow>
    </div>
  ),
}
`;export{e as default};
