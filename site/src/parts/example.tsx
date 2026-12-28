// The live example: knobs from meta.knobs, scenes from the demos, the address
// keeps all of it, so a link shows exactly what was on screen.
import * as React from "react"
import { MoonIcon, SmartphoneIcon } from "lucide-react"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import type { Knob } from "../../../registry/lib/meta"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { BASE, useT } from "../lib/i18n"
import type { ComponentData } from "../lib/registry"
import { ACCENTS, chooseAccent, SITE_ACCENT, isHex, setDark, useChosenAccent, useDark } from "../lib/theme"
import { Code } from "./code"
import { Rich } from "./rich"
import { usageFor } from "./usage"

export type Values = Record<string, string | number | boolean>
const SCENES = ["normal", "worst", "empty"] as const

export function readState(knobs: Knob[], search: string) {
  const query = new URLSearchParams(search)
  const values: Values = {}
  for (const knob of knobs) {
    const raw = query.get(knob.prop)
    let value: Values[string] = knob.default
    if (raw !== null) {
      if (knob.kind === "toggle") value = raw === "1"
      else if (knob.kind === "range") value = Math.min(knob.max, Math.max(knob.min, Number(raw) || 0))
      else if (knob.kind === "choice") value = knob.options.includes(raw) ? raw : knob.default
      else value = raw.slice(0, 200)
    }
    values[knob.prop] = value
  }
  const accent = query.get("accent")
  return { values, scene: query.get("scene") ?? "normal", narrow: query.get("narrow") === "1", accent: isHex(accent) ? accent : SITE_ACCENT }
}
type State = ReturnType<typeof readState>

function writeState(knobs: Knob[], state: State) {
  const query = new URLSearchParams()
  for (const knob of knobs) {
    const value = state.values[knob.prop]
    if (value !== knob.default) query.set(knob.prop, typeof value === "boolean" ? (value ? "1" : "0") : String(value))
  }
  if (state.scene !== "normal") query.set("scene", state.scene)
  if (state.accent !== SITE_ACCENT) query.set("accent", state.accent)
  if (state.narrow) query.set("narrow", "1")
  return query.toString()
}

export function Scene({ data, scene, values, onValue }: { data: ComponentData; scene: string; values: Values; /** For an example that has a handle of its own for something that is also a knob. */ onValue?: (prop: string, value: Values[string]) => void }) {
  const t = useT()
  const { Playground, demos } = data.demo ?? {}
  const Fixed = scene === "normal" && Playground ? undefined : demos?.[scene]
  const waiting = <p className="text-sm text-muted-foreground">{t("The example needs JavaScript.", "例子需要打开 JavaScript 才能动。")}</p>
  if (!Fixed && !Playground) return <p className="text-sm text-muted-foreground">{t("No example yet.", "例子还没写。")}</p>
  // A demo that cannot render on the server falls back and renders in the browser.
  return <React.Suspense fallback={waiting}>{Fixed ? <Fixed key={scene} /> : Playground && <Playground {...values} onValue={onValue} />}</React.Suspense>
}

/** What a choice is called, beside the value that goes into the code. */
const CHOICES: Record<string, string> = { success: "成功", failure: "失败", failed: "失败", default: "默认", sm: "小", md: "中", lg: "大", xl: "特大", top: "上", bottom: "下", left: "左", right: "右", start: "开头", center: "居中", end: "末尾", up: "上涨", down: "下跌", vertical: "竖排", horizontal: "横排", list: "列表", form: "表单", empty: "空", wide: "宽", danger: "危险", warning: "警告", info: "提示", neutral: "中性", progress: "进行中", unified: "合在一起", split: "左右对照", single: "单独一天", range: "一段日期", touch: "触屏", side: "旁边", secondary: "次要", outline: "描边", destructive: "危险", normal: "普通", none: "不要", more: "加载更多", pages: "分页", compact: "紧凑", bar: "条", cells: "格子", full: "整块", apart: "分在两头", digits: "数字", alphanumeric: "数字和字母", ready: "就绪", done: "完成", server: "服务器", local: "本地", detail: "详情", flaky: "时好时坏", nothing: "没有结果", "1": "周一", "0": "周日" }

const toggle = "inline-flex min-h-8 cursor-pointer items-center gap-2 text-sm pointer-coarse:min-h-11"

function Control({ knob, value, onChange }: { knob: Knob; value: Values[string]; onChange: (value: Values[string]) => void }) {
  const locale = useLocale()
  const id = React.useId()
  const label = knob.label[locale]
  if (knob.kind === "toggle")
    return <label className={toggle}><Checkbox checked={Boolean(value)} onCheckedChange={onChange} />{label}</label>
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="flex justify-between gap-2 text-xs text-muted-foreground">
        <span id={id}>{label}</span>
        {knob.kind === "range" && <span className="tabular-nums">{value} {knob.unit}</span>}
      </span>
      {knob.kind === "choice" ? (
        <Select value={String(value)} onValueChange={(next) => next !== null && onChange(next)}>
          <SelectTrigger aria-labelledby={id} className="w-full"><SelectValue>{(now: string) => (locale === "zh" && CHOICES[now] ? `${now} ${CHOICES[now]}` : now)}</SelectValue></SelectTrigger>
          <SelectContent>{knob.options.map((o) => <SelectItem key={o} value={o}>{o}{locale === "zh" && CHOICES[o] && <span className="text-muted-foreground">{CHOICES[o]}</span>}</SelectItem>)}</SelectContent>
        </Select>
      ) : knob.kind === "range" ? (
        <Slider aria-labelledby={id} className="flex h-8 items-center pointer-coarse:h-11" min={knob.min} max={knob.max} step={knob.step} value={[Number(value)]} onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : Number(next))} />
      ) : (
        <Input aria-labelledby={id} value={String(value)} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  )
}

export function Example({ data }: { data: ComponentData }) {
  const t = useT()
  const locale = useLocale()
  const { knobs, name } = data.meta
  const [local, setState] = React.useState<State>(() => readState(knobs, ""))
  const [ready, setReady] = React.useState(false)
  const dark = useDark()
  const accent = useChosenAccent()
  // The colour is the whole site's; the rest belongs to this example.
  const state = React.useMemo(() => ({ ...local, accent }), [local, accent])
  React.useEffect(() => { setState(readState(knobs, location.search)); setReady(true) }, [knobs])
  React.useEffect(() => {
    if (!ready) return
    const query = writeState(knobs, state)
    history.replaceState(null, "", location.pathname + (query ? `?${query}` : "") + location.hash)
  }, [knobs, state, ready])

  const patch = (change: Partial<State>) => setState((s) => ({ ...s, ...change }))
  const scenes = SCENES.filter((s) => data.demo?.demos?.[s])
  const sceneName = { normal: t("Normal", "正常"), worst: t("Worst case", "最坏"), empty: t("Empty", "空") }
  const live = state.scene === "normal" && Boolean(data.demo?.Playground)
  const preview = `${BASE}${locale === "zh" ? "zh/" : ""}components/${name}/preview/?${new URLSearchParams([...new URLSearchParams(writeState(knobs, { ...state, narrow: false })), ["dark", dark ? "1" : "0"]])}`

  return (
    <section aria-labelledby="example" className="flex min-w-0 flex-col gap-3">
      <h2 id="example" className="sr-only">{t("Example", "例子")}</h2>
      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-2.5">
          {scenes.length > 1 && (
            <fieldset className="flex gap-0.5 rounded-lg bg-muted p-0.5">
              <legend className="sr-only">{t("Scene", "场景")}</legend>
              {scenes.map((s) => (
                <label key={s} className="cursor-pointer rounded-md px-2.5 py-1 text-sm text-muted-foreground has-checked:bg-card has-checked:font-medium has-checked:text-foreground has-checked:shadow-xs has-focus-visible:outline-2 has-focus-visible:outline-ring pointer-coarse:py-2.5">
                  <input type="radio" name="scene" autoComplete="off" className="sr-only" checked={state.scene === s} onChange={() => patch({ scene: s })} />
                  {sceneName[s]}
                </label>
              ))}
            </fieldset>
          )}
          <fieldset className="flex items-center">
            <legend className="sr-only">{t("Theme colour", "主题色")}</legend>
            {ACCENTS.map((accent) => (
              <label key={accent} className="grid size-7 cursor-pointer place-items-center rounded-full has-checked:ring-2 has-checked:ring-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring pointer-coarse:size-11">
                <input type="radio" name="accent" className="sr-only" aria-label={accent} autoComplete="off" checked={state.accent === accent} onChange={() => chooseAccent(accent)} />
                {/* holdfast-ui-ignore H1: a colour the visitor picks, lit like a ball */}
                <span aria-hidden className="size-5 rounded-full ring-1 ring-foreground/10 ring-inset" style={{ background: `radial-gradient(circle at 32% 28%, color-mix(in oklab, ${accent}, white 38%), ${accent} 62%)` }} />
              </label>
            ))}
          </fieldset>
          <div className="flex gap-1 sm:ml-auto">
            {([[MoonIcon, t("Dark", "深色"), dark, setDark], [SmartphoneIcon, t("320 px wide", "320 宽"), state.narrow, (narrow: boolean) => patch({ narrow })]] as const).map(([Icon, label, on, set]) => (
              <Button key={label} variant="ghost" size="sm" role="switch" aria-checked={on} onClick={() => set(!on)} className="text-muted-foreground aria-checked:bg-muted aria-checked:text-foreground pointer-coarse:min-h-11"><Icon aria-hidden />{label}</Button>
            ))}
          </div>
        </div>
        {state.narrow ? (
          <div className="flex justify-center overflow-x-auto bg-(--foam) py-8">
            {/* A frame, not a narrow box: media queries answer to the window. */}
            <iframe key={preview} src={preview} title={t("Preview at 320 px", "320 像素宽的预览")} className="h-[28rem] w-80 shrink-0 rounded-xl bg-background shadow-lg ring-1 ring-foreground/10" />
          </div>
        ) : data.meta.group === "page" ? (
          <iframe key={preview} src={preview} title={t("Preview", "预览")} className="block h-[40rem] w-full bg-background" />
        ) : (
          <div data-testid="stage" className="flex min-h-96 min-w-0 flex-wrap items-center justify-center gap-3 bg-(--foam) p-4 sm:p-12">
            <Scene data={data} scene={state.scene} values={state.values} onValue={(prop, value) => patch({ values: { ...state.values, [prop]: value } })} />
          </div>
        )}
        {knobs.length > 0 && (
          <div className="border-t px-5 py-4">
            {live ? (
              <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {knobs.map((knob) => <Control key={knob.prop} knob={knob} value={state.values[knob.prop]} onChange={(value) => patch({ values: { ...state.values, [knob.prop]: value } })} />)}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <Rich>{t("This scene is fixed. The knobs work in the normal one.", "这个场景是固定的，旋钮在「正常」里用。")}</Rich>
                <Button variant="outline" size="sm" onClick={() => patch({ scene: "normal" })}>{t("Back to normal", "回到正常")}</Button>
              </div>
            )}
          </div>
        )}
      </div>
      <Code code={usageFor(data, state.values)} label={t("Code for this example", "这个例子的代码")} />
    </section>
  )
}
