import { ACCENTS, chooseAccent, DEFAULT_ACCENT, useChosenAccent } from "../lib/theme"
import { useT } from "../lib/i18n"
import { CopyButton } from "../parts/code"

/** Recolours the whole site, and hands over the command that does the same to yours. */
export function Swatches({ command }: { command: string }) {
  const t = useT()
  const chosen = useChosenAccent()
  return (
    <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-popover py-1.5 pr-2 pl-4 shadow-lg ring-1 ring-foreground/10">
      <fieldset className="flex items-center gap-1">
        <legend className="sr-only">{t("Theme colour", "主题色")}</legend>
        <span aria-hidden className="mr-1.5 text-sm text-muted-foreground max-sm:hidden">{t("Make it yours", "换成你的颜色")}</span>
        {ACCENTS.map((accent) => (
          <label key={accent} className="grid size-8 cursor-pointer place-items-center rounded-full ring-foreground has-checked:ring-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring pointer-coarse:size-11">
            {/* Without autoComplete="off" a browser brings back last time's dot after a reload, and pressing it again does nothing. */}
            <input type="radio" name="home-accent" autoComplete="off" className="sr-only" aria-label={accent} checked={chosen === accent} onChange={() => chooseAccent(accent)} />
            {/* holdfast-ui-ignore H1: a colour the visitor picks, lit like a ball */}
            <span aria-hidden className="size-6 rounded-full shadow-inner ring-1 ring-foreground/10 ring-inset" style={{ background: `radial-gradient(circle at 32% 28%, color-mix(in oklab, ${accent}, white 38%), ${accent} 62%)` }} />
          </label>
        ))}
      </fieldset>
      {chosen !== DEFAULT_ACCENT && <CopyButton text={command} label={t("Copy the command for it", "复制这套颜色的安装命令")} className="ml-2 animate-in rounded-full duration-200 fade-in slide-in-from-left-2 motion-reduce:animate-none" />}
    </div>
  )
}
