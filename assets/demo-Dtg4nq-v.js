const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { CompareSlider } from "@/registry/base-nova/components/holdfast-ui/compare-slider"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { usePaintings } from "../image-viewer/pictures"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ orientation = "horizontal", disabled = false }: { orientation?: "horizontal" | "vertical"; disabled?: boolean }) {
  const t = useT(), painted = usePaintings(["noon", "dusk"], "large")
  return (
    <CompareSlider
      className="max-w-2xl"
      label={t("The lighthouse at noon and at dusk", "灯塔，正午和黄昏")}
      labels={{ before: t("Noon", "正午"), after: t("Dusk", "黄昏") }}
      before={<img src={painted("noon")} width={1200} height={800} alt={t("A lighthouse on a cliff in bright daylight", "阳光下悬崖上的灯塔")} />}
      after={<img src={painted("dusk")} width={1200} height={800} alt={t("The same lighthouse at dusk, its lamp lit", "黄昏时的同一座灯塔，灯亮着")} />}
      {...{ orientation, disabled }}
    />
  )
}

/** Not a picture: the same receipt, before and after somebody looked at its spacing. */
function Receipt({ tidy = false }: { tidy?: boolean }) {
  const t = useT()
  const rows = [[t("Oat flat white", "燕麦拿铁"), "4.20"], [t("Almond croissant", "杏仁可颂"), "3.80"], [t("Filter coffee beans, 250 g", "手冲咖啡豆 250 克"), "14.50"]]
  return (
    <div className={tidy ? "flex flex-col gap-3 bg-card p-6 pb-16 text-sm" : "flex flex-col gap-1 bg-muted p-6 pb-16 text-base"}>
      <p className={tidy ? "font-medium" : "text-center text-xl"}>{t("Harbour Café", "港口咖啡")}</p>
      {rows.map(([name, price]) => (
        <p key={name} className={tidy ? "flex justify-between gap-4 border-t pt-3 text-muted-foreground" : "flex gap-2"}><span>{name}</span><span className={tidy ? "text-foreground tabular-nums" : ""}>{price}</span></p>
      ))}
      <p className={tidy ? "flex justify-between gap-4 border-t pt-3 font-medium" : "flex gap-2"}><span>{t("Total", "合计")}</span><span className="tabular-nums">22.50</span></p>
    </div>
  )
}

function Worst() {
  const t = useT(), painted = usePaintings(["noon", "dusk", "pots", "lake"], "large")
  return (
    <div className="grid w-full max-w-2xl items-start gap-6 sm:grid-cols-2">
      <CompareSlider label={t("The receipt before and after", "收据改前改后")} defaultValue={46} before={<Receipt />} after={<Receipt tidy />} />
      <CompareSlider
        orientation="vertical"
        label={t("The pots, from above to below", "陶瓶，从上到下")}
        labels={{ before: t("Exactly as it came out of the camera, without any changes at all", "相机直出，什么都没有改过，连裁剪都没有做过的那一张"), after: "Donaudampfschifffahrtsgesellschaft" }}
        before={<img src={painted("pots")} width={1000} height={1000} alt={t("Two pots on a table", "桌上的两件陶器")} />}
        after={<img src={painted("pots")} width={1000} height={1000} alt={t("The same, without colour", "同一张，去掉颜色")} className="grayscale" />}
      />
      <CompareSlider className="max-w-32" label={t("Very small", "很小的一张")} defaultValue={8} before={<img src={painted("noon")} width={1200} height={800} alt="" />} after={<img src={painted("dusk")} width={1200} height={800} alt="" />} />
      <CompareSlider disabled label={t("Not now", "暂不可用")} defaultValue={100} before={<img src={painted("lake")} width={1200} height={900} alt="" />} after={<img src={painted("lake")} width={1200} height={900} alt="" className="contrast-50" />} />
    </div>
  )
}

function One({ orientation }: { orientation?: "vertical" }) {
  const [value, setValue] = React.useState(40)
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <CompareSlider orientation={orientation} label="Harbour" value={value} onValueChange={setValue} onValueCommitted={(n) => setLog((l) => [...l, String(n)])} before={<div className="h-48 bg-muted" />} after={<div className="h-48 bg-foreground/60" />} />
      <output data-testid="value">{value}</output>
      <output data-testid="saved">{log.join(",")}</output>
    </div>
  )
}

/** The page has the last word: it takes nothing above 60, and moves the value itself as well. */
function Capped() {
  const [value, setValue] = React.useState(40)
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <Button size="sm" variant="outline" className="self-start pointer-coarse:min-h-11" onClick={() => setValue(30)}>Set to 30</Button>
      <CompareSlider label="Harbour" value={value} onValueChange={(n) => setValue(Math.min(n, 60))} onValueCommitted={(n) => setLog((l) => [...l, String(n)])} before={<div className="h-48 bg-muted" />} after={<div className="h-48 bg-foreground/60" />} />
      <output data-testid="value">{value}</output>
      <output data-testid="saved">{log.join(",")}</output>
    </div>
  )
}

/** Somebody listens to the same things as the component does. */
function Heard() {
  const [log, setLog] = React.useState<string[]>([])
  const box = React.useRef<HTMLDivElement>(null)
  const hear = (what: string) => setLog((l) => [...l, what])
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <CompareSlider ref={box} label="Harbour" onPointerDown={() => hear(box.current?.dataset.slot ?? "")} onDoubleClick={() => hear("twice")} onValueCommitted={(n) => hear(String(n))} before={<div className="h-48 bg-muted" />} after={<div className="h-48 bg-foreground/60" />} />
      <output data-testid="heard">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  one: () => <One />,
  vertical: () => <One orientation="vertical" />,
  capped: () => <Capped />,
  heard: () => <Heard />,
  rtl: () => <div dir="rtl" className="w-full"><One /></div>,
}
`;export{e as default};
