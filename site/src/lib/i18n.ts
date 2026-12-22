import { useLocale, type Locale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import type { Text } from "../../../registry/lib/meta"

export type { Locale, Text }
export const BASE = import.meta.env.BASE_URL

/** `t("Install", "安装")`, or `t(meta.title)`. */
export function useT() {
  const locale = useLocale()
  return (en: string | Text, zh?: string) => (typeof en === "string" ? (locale === "zh" ? (zh ?? en) : en) : en[locale])
}

export const href = (locale: Locale, page = "") => `${BASE}${locale === "zh" ? "zh/" : ""}${page}`
