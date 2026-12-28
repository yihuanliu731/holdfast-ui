import * as React from "react"
import { DownloadIcon, FileTextIcon } from "lucide-react"
import { AdaptiveDialog } from "@/registry/base-nova/components/holdfast-ui/adaptive-dialog"
import { DataView, useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { Button } from "@/components/ui/button"
import { useT } from "../lib/i18n"
import { CopyButton } from "./code"

/** A file as something to use: read it here, copy it, and only then save it. */
export function FileSheet({ url, name, about, label, className }: { url: string; name: string; about: string; label: string; className?: string }) {
  const t = useT()
  return (
    <AdaptiveDialog
      placement="side"
      size="lg"
      title={name}
      description={about}
      trigger={<Button variant="outline" className={className}><FileTextIcon aria-hidden />{label}</Button>}
      bodyClassName="p-0"
    >
      <Contents url={url} name={name} saveLabel={t("Save the file", "存成文件")} />
    </AdaptiveDialog>
  )
}

function Contents({ url, name, saveLabel }: { url: string; name: string; saveLabel: string }) {
  const t = useT()
  const file = useAsyncData(async (signal) => {
    const answer = await fetch(url, { signal })
    if (!answer.ok) throw new Error(String(answer.status))
    return answer.text()
  }, [url])
  const save = () => {
    const link = Object.assign(document.createElement("a"), { href: url, download: name })
    link.click()
  }
  return (
    <DataView {...file} className="gap-0">
      {(text) => (
        <>
          <div className="sticky top-0 z-10 flex items-center gap-2 border-y bg-card/90 px-4 py-2 backdrop-blur-md">
            <CopyButton text={text} label={t("Copy all of it", "复制全文")} />
            <Button variant="ghost" onClick={save} className="text-muted-foreground"><DownloadIcon aria-hidden />{saveLabel}</Button>
            <span className="ml-auto text-xs text-muted-foreground tabular-nums">{t(`${text.split("\n").length} lines`, `${text.split("\n").length} 行`)}</span>
          </div>
          <pre className="px-4 py-4 font-mono text-xs leading-5 break-words whitespace-pre-wrap">{text}</pre>
        </>
      )}
    </DataView>
  )
}
