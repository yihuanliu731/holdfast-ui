import { useT } from "../lib/i18n"

export function Requirements() {
  const t = useT()
  return <p className="text-sm text-muted-foreground">{t("Needs React 19, Tailwind CSS v4 and a base-* style of shadcn/ui.", "需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 base-* 样式。")}</p>
}
