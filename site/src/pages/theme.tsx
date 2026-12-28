import * as React from "react"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { contrast } from "../../../cli/color.mjs"
import { CLI } from "../config"
import { useT } from "../lib/i18n"
import { ACCENTS, SITE_ACCENT, isHex, themeFor, chooseAccent, chosenNow, useChosenAccent, type Mode, type Vars } from "../lib/theme"
import { Code, Command } from "../parts/code"
import { card, More, Rich, Section } from "../parts/rich"
import { Cover } from "../parts/cover"
import { Docs } from "../parts/docs"

const css = (selector: string, vars: Vars) => `${selector} {\n${Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`).join("\n")}\n}`

export default function Theme() {
  const t = useT()
  const [text, setText] = React.useState(SITE_ACCENT)
  const accent = useChosenAccent()
  const choose = (typed: string) => {
    const value = typed.trim()
    setText(value)
    const hex = value.startsWith("#") ? value : `#${value}`
    if (!isHex(hex)) return
    const full = hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join("")}` : hex.toLowerCase()
    chooseAccent(full)
    history.replaceState(null, "", full === SITE_ACCENT ? location.pathname : `?accent=${encodeURIComponent(full)}`)
  }
  React.useEffect(() => {
    const asked = new URLSearchParams(location.search).get("accent")
    if (isHex(asked)) choose(asked)
    else setText(chosenNow())
  }, [])
  const theme = themeFor(accent)
  const invalid = !isHex(text.startsWith("#") ? text : `#${text}`)
  const pairs = [
    [t("Text on the main button", "主按钮上的字"), "primary-foreground", "primary"],
    [t("Accent as text on the page", "强调色当文字用"), "primary", "background"],
    [t("Body text", "正文"), "foreground", "background"],
    [t("Secondary text on a card", "卡片上的次要文字"), "muted-foreground", "card"],
    [t("Success on a card", "卡片上的成功色"), "success", "card"],
    [t("Warning on a card", "卡片上的警告色"), "warning", "card"],
    [t("Info on a card", "卡片上的提示色"), "info", "card"],
    [t("Danger on a card", "卡片上的危险色"), "destructive", "card"],
  ]
  const modes: [Mode, string][] = [["light", t("Light", "浅色")], ["dark", t("Dark", "深色")]]
  return (
    <Docs cover={<Cover title={t("Theme", "主题")}>
        {t("Give one colour. Light and dark variables are worked out from it, and the whole page changes so you can look. Where the colour would be hard to read, it is adjusted.", "给一个颜色，算出浅色和深色两套变量，整个页面马上换上给你看。读不清的地方会调一下这个颜色。")}
      </Cover>} contents={[["try", t("Try a colour", "换个颜色")], ["contrast", t("Contrast", "对比度")], ["use", t("Use it", "用到项目里")]]}>
      <Section id="try" title={t("Try a colour", "换个颜色")}>
      <div className={`${card} flex flex-col gap-4`}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            {t("Pick", "取色")}
            {/* holdfast-ui-ignore H3: only the browser has a colour picker */}
            <input type="color" value={accent} onChange={(e) => choose(e.target.value)} className="h-8 w-14 cursor-pointer rounded-lg border border-input bg-card p-0.5 pointer-coarse:h-11" />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs text-muted-foreground">
            {t("Hex value", "色值")}
            <Input value={text} onChange={(e) => choose(e.target.value)} aria-invalid={invalid} spellCheck={false} className="w-32 font-mono text-foreground" />
          </label>
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t("Examples", "几个例子")}>
            {ACCENTS.map((a) => (
              <Button key={a} variant="ghost" size="icon" aria-label={a} aria-pressed={a === accent} onClick={() => choose(a)} className="rounded-full aria-pressed:ring-2 aria-pressed:ring-foreground">
                {/* holdfast-ui-ignore H1: a colour the visitor picks, lit like a ball */}
                <span className="size-5 rounded-full ring-1 ring-foreground/10 ring-inset" style={{ background: `radial-gradient(circle at 32% 28%, color-mix(in oklab, ${a}, white 38%), ${a} 62%)` }} />
              </Button>
            ))}
          </div>
        </div>
        <p role="status" className={invalid ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {invalid ? t("Write it like #0f5f6e.", "请按 #0f5f6e 这样写。") : theme.light.primary?.toLowerCase() !== accent.toLowerCase() && <Rich>{t(`On light ground it becomes \`${theme.light.primary}\`: as it is, white words on it, or it as words on white, could not be read.`, `浅色下调成了 \`${theme.light.primary}\`：原来的颜色配白字、或者当文字放在白底上，都看不清。`)}</Rich>}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button>{t("Main action", "主要操作")}</Button>
          <Button variant="outline">{t("Secondary", "次要")}</Button>
          <More href="#contrast">{t("A link", "一个链接")}</More>
          <span className="flex items-center gap-1 text-sm text-success"><CircleCheckIcon aria-hidden className="size-4" />{t("Done", "完成")}</span>
          <span className="flex items-center gap-1 text-sm text-warning"><TriangleAlertIcon aria-hidden className="size-4" />{t("Careful", "注意")}</span>
          <span className="flex items-center gap-1 text-sm text-info"><InfoIcon aria-hidden className="size-4" />{t("Note", "提示")}</span>
        </div>
      </div>
      </Section>
      <Section id="contrast" title={t("Contrast", "对比度")} intro={t("Text needs at least 4.5 to 1.", "文字至少要 4.5 比 1。")}>
        <div className="grid gap-3 md:grid-cols-2">
          {modes.map(([mode, label]) => (
            <div key={mode} className="overflow-hidden rounded-2xl bg-card shadow-xs ring-1 ring-foreground/8">
              <h3 className="border-b px-4 py-2 text-base font-medium">{label}</h3>
              <ul className="divide-y">
                {pairs.map(([name, fg, bg]) => {
                  const ratio = contrast(theme[mode][fg], theme[mode][bg])
                  return (
                    <li key={name} className="flex items-center gap-3 px-4 py-2 text-sm">
                      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-md border text-xs font-semibold" style={{ color: theme[mode][fg], background: theme[mode][bg] }}>Aa</span>
                      <span className="min-w-0 flex-1">{name}</span>
                      <span className="tabular-nums">{ratio.toFixed(1)}</span>
                      <span className={ratio >= 4.5 ? "w-14 text-xs text-success" : "w-14 text-xs text-destructive"}>{ratio >= 4.5 ? t("pass", "够") : t("too low", "不够")}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </Section>
      <Section id="use" title={t("Use it", "用到项目里")}>
        <p className="text-sm"><Rich>{t("Run the command in your project, or paste the variables into your CSS. Not for Tailwind v3, whose variables have another format.", "在项目里跑命令，或把变量贴进你的 CSS。Tailwind v3 的变量格式不同，别用。")}</Rich></p>
        <Command label={t("Theme command", "主题命令")}>{`${CLI} theme "${accent}"`}</Command>
        <Code code={`${css(":root", theme.light)}\n\n${css(".dark", theme.dark)}`} label={t("Theme variables", "主题变量")} />
      </Section>
    </Docs>
  )
}
