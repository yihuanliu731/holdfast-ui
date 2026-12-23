import { ACCENTS } from "../lib/theme"
import { useT } from "../lib/i18n"

/** Recolours the whole page, to show that one variable is enough. */
export function Swatches({ value, onChange }: { value: string; onChange: (accent: string) => void }) {
  const t = useT()
  return (
    <fieldset className="pointer-events-auto flex items-center gap-1 rounded-full bg-popover py-1.5 pr-2 pl-4 shadow-lg ring-1 ring-foreground/10">
      <legend className="sr-only">{t("Theme colour", "主题色")}</legend>
      <span aria-hidden className="mr-1.5 text-sm text-muted-foreground">{t("Make it yours", "换成你的颜色")}</span>
      {ACCENTS.map((accent) => (
        <label key={accent} className="grid size-8 cursor-pointer place-items-center rounded-full ring-foreground has-checked:ring-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring pointer-coarse:size-11">
          <input type="radio" name="home-accent" className="sr-only" aria-label={accent} checked={value === accent} onChange={() => onChange(accent)} />
          {/* holdfast-ui-ignore H1: a colour the visitor picks, lit like a ball */}
          <span aria-hidden className="size-6 rounded-full shadow-inner ring-1 ring-foreground/10 ring-inset" style={{ background: `radial-gradient(circle at 32% 28%, color-mix(in oklab, ${accent}, white 38%), ${accent} 62%)` }} />
        </label>
      ))}
    </fieldset>
  )
}
