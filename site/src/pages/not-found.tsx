import { href, useT } from "../lib/i18n"
import { link, PageHeader } from "../parts/rich"

export default function NotFound() {
  const t = useT()
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t("Page not found", "找不到这一页")}>{t("The address may have changed.", "地址可能变了。")}</PageHeader>
      <p className="flex gap-4 text-sm">
        <a className={link} href={href("en")}>Home</a>
        <a className={link} href={href("zh")} lang="zh">回首页</a>
      </p>
    </div>
  )
}
