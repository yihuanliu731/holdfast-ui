import { href, useT } from "../lib/i18n"
import { More } from "../parts/rich"
import { Cover } from "../parts/cover"
import { Mark } from "../parts/mark"

export default function NotFound() {
  const t = useT()
  return (
    <div className="flex flex-col gap-2">
      <Mark className="size-24" />
    <Cover title={t("Page not found", "找不到这一页")} actions={<div className="flex gap-6"><More href={href("en")}>Home</More><span lang="zh"><More href={href("zh")}>回首页</More></span></div>}>
      {t("There is nothing here. The address may have changed.", "这里没有东西，地址可能变了。")}
    </Cover>
    </div>
  )
}
