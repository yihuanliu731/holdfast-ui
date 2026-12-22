"use client"

import * as React from "react"

export type Locale = "en" | "zh"
type Dictionary<T> = { en: T; zh: T }

const LocaleContext = React.createContext<Locale>("en")

/** Sets the language of the built-in texts for everything inside it. */
export function HoldfastLocale({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>
}

export function useLocale() {
  return React.useContext(LocaleContext)
}

/** The built-in texts for the current language, with the caller's own on top. */
export function useLabels<T extends object>(dictionary: Dictionary<T>, own?: Partial<T>): T {
  const locale = React.useContext(LocaleContext)
  return { ...dictionary[locale], ...own }
}
