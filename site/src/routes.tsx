// Every page of the site. The server writes them all; the browser loads the one it is on.
import * as React from "react"
import { HoldfastLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { BASE, href, type Locale } from "./lib/i18n"
import { components, loadComponent } from "./lib/registry"
import { Layout } from "./parts/layout"

interface Loaded {
  content: React.ReactNode
  title: { en: string; zh: string }
  description: { en: string; zh: string }
  bare?: boolean
}

const fixed = {
  "": { load: () => import("./pages/home"), title: { en: "React components that finish the job", zh: "把一件事办完的 React 组件" }, description: { en: "Components for confirming, loading, filtering and retrying, with updates that keep your edits.", zh: "确认、加载、筛选、失败重试的组件，更新时保留你的改动。" } },
  "components/": { load: () => import("./pages/components"), title: { en: "Components", zh: "组件" }, description: { en: "All components.", zh: "全部组件。" } },
  "standard/": { load: () => import("./pages/standard"), title: { en: "Design standard", zh: "设计标准" }, description: { en: "Colour, type, spacing, motion, states and wording, rule by rule.", zh: "颜色、字号、间距、动效、状态、文案，逐条写清。" } },
  "skill/": { load: () => import("./pages/skill"), title: { en: "Skill", zh: "Skill" }, description: { en: "Have your AI follow the standard.", zh: "让 AI 照着标准写界面。" } },
  "updates/": { load: () => import("./pages/updates"), title: { en: "How updates work", zh: "更新是怎么回事" }, description: { en: "Merging your edits with upstream changes.", zh: "把你的改动和上游的改动合起来。" } },
  "theme/": { load: () => import("./pages/theme"), title: { en: "Theme", zh: "主题" }, description: { en: "One colour in, light and dark variables out, with contrast checked.", zh: "给一个颜色，得到明暗两套变量，并检查对比度。" } },
  "layouts/": { load: () => import("./pages/layouts"), title: { en: "Page layouts", zh: "页面版式" }, description: { en: "Whole page layouts.", zh: "整页版式。" } },
}

async function load(page: string): Promise<Loaded> {
  if (Object.hasOwn(fixed, page)) {
    const route = fixed[page as keyof typeof fixed]
    const Page = (await route.load()).default
    return { content: <Page />, title: route.title, description: route.description }
  }
  const [, name, preview] = /^components\/([\w-]+)\/(preview\/)?$/.exec(page) ?? []
  const data = name ? await loadComponent(name) : undefined
  if (data) {
    const Page = (await (preview ? import("./pages/preview") : import("./pages/component"))).default
    return { content: <Page data={data} />, title: data.meta.title, description: data.meta.summary, bare: Boolean(preview) }
  }
  const NotFound = (await import("./pages/not-found")).default
  return { content: <NotFound />, title: { en: "Page not found", zh: "找不到这一页" }, description: { en: "", zh: "" } }
}

export const pages = () => ["en", "zh"].flatMap((locale) => [...Object.keys(fixed), ...components.flatMap((c) => [`components/${c.name}/`, `components/${c.name}/preview/`])].map((p) => (locale === "zh" ? `zh/${p}` : p)))

/** "zh/theme/" is the Chinese theme page. */
export async function route(path: string) {
  const locale: Locale = path.startsWith("zh/") ? "zh" : "en"
  const page = locale === "zh" ? path.slice(3) : path
  const { content, title, description, bare } = await load(page)
  return {
    element: (
      <React.StrictMode>
        <HoldfastLocale locale={locale}>{bare ? content : <Layout page={page}>{content}</Layout>}</HoldfastLocale>
      </React.StrictMode>
    ),
    lang: locale === "zh" ? "zh-CN" : "en",
    title: page ? `${title[locale]} · holdfast-ui` : `holdfast-ui: ${title[locale]}`,
    description: description[locale],
    hidden: Boolean(bare) || page === "404/",
    alternates: page === "404/" || bare ? [] : [{ lang: "en", href: href("en", page) }, { lang: "zh-CN", href: href("zh", page) }],
  }
}

export const pathOf = (pathname: string) => pathname.slice(BASE.length).replace(/index\.html$/, "").replace(/([^/])$/, "$1/")
