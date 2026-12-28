import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { Merge } from "../home/merge"
import { Play } from "../home/play/play"
import { Shelf } from "../home/play/shelf"
import { href, useT } from "../lib/i18n"
import { parts } from "../lib/registry"
import { More } from "../parts/rich"

export default function Home() {
  const t = useT(), locale = useLocale()
  return (
    <>
      <Play />
      <Shelf />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-24 px-4 sm:px-6">
        <More href={href(locale, "components/")} className="-mt-16 self-center">{t(`All ${parts.length} components`, `看全部 ${parts.length} 个组件`)}</More>
        <Merge />
      </div>
    </>
  )
}
