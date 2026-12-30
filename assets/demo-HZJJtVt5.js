const t=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { createToast, ToastStack, type ToastFunction, type ToastOptions } from "@/registry/base-nova/components/holdfast-ui/toast-stack"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const later = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** A few cells, one for each test: what a figure can be. */
function Cells({ failed = 0 }: { failed?: number }) {
  return (
    <span className="grid grid-cols-5 gap-1">
      {Array.from({ length: 20 }, (_, i) => <span key={i} className={i >= 20 - failed ? "size-1 rounded-full bg-destructive" : "size-1 rounded-full bg-success-vivid"} />)}
    </span>
  )
}

function Photo() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden className="size-full">
      <rect width={44} height={44} className="fill-info-vivid/25" />
      <circle cx={31} cy={14} r={5} className="fill-warning-vivid/80" />
      <path d="M0 34 13 20l11 12 6-6 14 13v5H0Z" className="fill-foreground/55" />
    </svg>
  )
}

/** Fills up in steps, the way an upload reports back. */
async function upload(toast: ToastFunction, start: ToastOptions, end: ToastOptions, alive: () => boolean) {
  const id = toast.loading({ ...start, progress: 0 })
  for (let part = 0; part < 1; part += 0.09) {
    await later(140)
    if (!alive()) return
    toast.update(id, { progress: Math.min(part + 0.09, 0.99) })
  }
  toast.success({ ...end, id })
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ limit = 5, align = "center" }: { limit?: number; align?: "start" | "center" | "end" }) {
  const t = useT()
  const [toast] = React.useState(createToast)
  const box = React.useRef<HTMLDivElement>(null)
  const live = React.useRef(true)
  const first = React.useRef({
    a: { id: "invite", title: t("Mina joined the project", "沈南加入了项目"), description: t("She can edit from now on", "现在起可以编辑"), timeout: 0 },
    b: { id: "tests", title: t("Tests passed", "测试通过"), description: t("20 checks in 1 min 12 s", "20 项，用时 1 分 12 秒"), figure: <Cells />, timeout: 0 },
    c: { id: "photos", title: t("3 photos uploaded", "已上传 3 张照片"), description: t("Now in Spring album", "已放进「春季画册」"), figure: <Photo />, timeout: 0 },
  })
  React.useEffect(() => {
    live.current = true
    const { a, b, c } = first.current
    toast(a)
    toast(b)
    toast.success(c)
    return () => void (live.current = false)
  }, [toast])

  const publish = (id?: string): unknown => toast.promise(later(1600).then(() => { if (!id) throw new Error("offline") }), {
    loading: { id, title: t("Publishing", "正在发布"), description: t("Harbour site", "港湾官网") },
    success: { title: t("Published", "已发布"), description: t("Harbour site is live, and the old version is kept for 30 days in case you want it back.", "港湾官网已上线，旧版本保留 30 天，需要时可以换回来。") },
    error: { title: t("Not published", "没发布成功"), description: t("The connection was lost halfway.", "网络中途断开了。"), action: { label: t("Retry", "重试"), onClick: () => publish(id ?? "publish") } },
  }).catch(() => {})
  return (
    <div ref={box} className="relative flex h-96 w-full max-w-xl flex-col items-center overflow-hidden rounded-xl bg-secondary/60 p-6 ring-1 dark:bg-card ring-foreground/6 ring-inset">
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={() => void upload(toast, { title: t("Uploading 4 photos", "正在上传 4 张照片"), description: t("36 MB", "共 36 MB") }, { title: t("4 photos uploaded", "已上传 4 张照片"), description: t("Now in Spring album", "已放进「春季画册」") }, () => live.current)}>{t("Upload", "上传")}</Button>
        <Button variant="outline" onClick={() => toast({ title: t("Moved to the bin", "已移到回收站"), description: "invoice-2026-11.pdf", action: { label: t("Undo", "撤销"), within: 8000, onClick: () => toast.success(t("Put back", "已放回原处")) } })}>{t("Delete", "删除")}</Button>
        <Button variant="outline" onClick={() => publish("publish")}>{t("Publish", "发布")}</Button>
        <Button variant="outline" onClick={() => publish()}>{t("Publish, offline", "断网时发布")}</Button>
        <Button variant="outline" onClick={() => toast(t("Link copied", "链接已复制"))}>{t("Copy link", "复制链接")}</Button>
      </div>
      <ToastStack toast={toast} container={box} limit={limit} align={align} />
    </div>
  )
}

function Worst() {
  const t = useT()
  const [toast] = React.useState(createToast)
  const words = React.useRef(t)
  React.useEffect(() => {
    const t = words.current
    for (let i = 1; i <= 9; i++) toast({ id: \`n\${i}\`, title: t(\`Message \${i} of a busy minute\`, \`忙碌的一分钟里的第 \${i} 条\`), timeout: 0 })
    toast({ id: "short", title: "OK", timeout: 0 })
    toast.loading({ id: "work", title: t("Copying", "正在复制"), progress: 0.42, description: "Donaudampfschifffahrtsgesellschaftskapitän-2026-final-final.tiff" })
    toast.error({ id: "long", title: t("The invoice for the harbour site could not be sent to all of the eleven people who are waiting for it", "港湾官网的账单没能发给正在等它的全部十一位同事，其中有三位的邮箱已经停用"), description: t("Three of the addresses no longer exist. Check them in the project settings, then send it again.", "请到项目设置里核对这三个地址，改好以后再发送一次。"), action: { label: t("Check the addresses", "核对收件地址"), onClick: () => {} } })
  }, [toast])
  return <ToastStack toast={toast} />
}

/** An app that has something to say the moment it is there, with the stack written after it. */
function Eager({ toast }: { toast: ToastFunction }) {
  React.useEffect(() => {
    toast({ id: "news", title: "Checking for a new version", timeout: 0 })
    toast.update("news", { title: "A new version is out" })
    toast({ id: "short", title: "Never mind", timeout: 0 })
    toast.dismiss("short")
    toast({ id: "old", title: "From before", timeout: 0, onClose: () => {} })
  }, [toast])
  return <p className="text-sm">Harbour site</p>
}
function Early() {
  const [toast] = React.useState(createToast)
  const [there, setThere] = React.useState(true), [sent, setSent] = React.useState(0)
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Eager toast={toast} />
      <Button variant="outline" onClick={() => setThere(!there)}>{there ? "Take the stack away" : "Put it back"}</Button>
      <Button variant="outline" onClick={() => toast({ title: "Said meanwhile", timeout: 0 })}>Say something</Button>
      <Button variant="outline" onClick={() => toast({ title: "Moved", action: { label: "Undo", onClick: () => ({ then: (done: () => void) => { setSent((n) => n + 1); done() } }) } })}>Move</Button>
      <output data-testid="sent">{sent}</output>
      {there && <ToastStack toast={toast} />}
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  early: () => <Early />,
  one: () => {
    const [toast] = React.useState(createToast)
    const [log, setLog] = React.useState<string[]>([])
    const work = React.useRef<{ done: () => void; fail: () => void }>(null)
    const say = (text: string) => setLog((l) => [...l, text])
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => { for (const title of ["First", "Second", "Third"]) toast({ title, timeout: 0 }) }}>Three</Button>
        <Button onClick={() => toast({ title: "Moved", action: { label: "Undo", within: 1600, onClick: () => say("undone") }, onClose: () => say("gone") })}>Move</Button>
        <Button onClick={() => { void toast.promise(new Promise<void>((done, fail) => { work.current = { done, fail } }), { loading: "Sending", success: { title: "Sent", timeout: 0, description: "It went to eleven people, and each of them gets a copy of the invoice as well as the letter." }, error: "Not sent" }).catch(() => {}) }}>Send</Button>
        <Button onClick={() => work.current?.done()}>Finish</Button>
        <Button onClick={() => work.current?.fail()}>Break</Button>
        <output data-testid="log">{log.join(",")}</output>
        <ToastStack toast={toast} timeout={700} />
      </div>
    )
  },
}
`;export{t as default};
