const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { FileDrop, type FileDropProps } from "@/registry/base-nova/components/holdfast-ui/file-drop"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { pictures } from "../image-viewer/pictures"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const MB = 1024 * 1024
/** A file that says it is \`size\` bytes long, without taking up that much room. */
function pretend(name: string, size: number, type: string, content = "") {
  const file = new File([content], name, { type, lastModified: size })
  Object.defineProperty(file, "size", { value: size })
  return file
}
const photo = (name: string, size: number, painter: keyof typeof pictures) => pretend(name, size, "image/svg+xml", decodeURIComponent(pictures[painter]().slice(19)))

/** What somebody might have lying around. The last one is too big, and a film. */
export const samples = (t: (en: string, zh: string) => string) => [  photo(t("lighthouse at dusk.jpg", "黄昏的灯塔.jpg"), 4.2 * MB, "dusk"),
  pretend(t("Harbour wall survey, second round, final version.pdf", "港口防波堤勘测报告（第二轮修改后的最终版）.pdf"), 9.6 * MB, "application/pdf"),
  pretend(t("tide tables 2027.xlsx", "2027 年潮汐表.xlsx"), 0.4 * MB, ""),
  pretend(t("drone flight over the pier.mov", "无人机飞越码头.mov"), 212 * MB, "video/quicktime"),
]

/** Lets go of files over the box, the way a browser does. */
export function letGo(box: Element | null | undefined, files: File[], kind: "dragenter" | "dragover" | "dragleave" | "drop" = "drop", at?: { x: number; y: number }) {
  const data = new DataTransfer(), sizes = files.map((file) => file.size)
  files.forEach((file) => data.items.add(file))
  // What comes out on the other side is a copy. It has to be told again how long it is.
  if (kind === "drop") [...data.files].forEach((file, i) => file.size !== sizes[i] && Object.defineProperty(file, "size", { value: sizes[i] }))
  const copies = [...data.files]
  Object.defineProperty(data, "files", { value: files.map((file, i) => copies[i]?.size === file.size ? copies[i] : file) })
  box?.dispatchEvent(new DragEvent(kind, { bubbles: true, cancelable: true, dataTransfer: data, clientX: at?.x, clientY: at?.y }))
}

/** Stands in for a server. \`speed\` is how long a megabyte takes, in ms. */
export function pretendUpload(speed: number, fails: (file: File) => string | undefined = () => undefined): FileDropProps["upload"] {
  return (file, { onProgress, signal }) => new Promise((done, stop) => {
    const all = 500 + (file.size / MB) * speed, start = performance.now(), problem = fails(file)
    const timer = setInterval(() => {
      const way = (performance.now() - start) / all
      // A line is never even: it goes in gushes.
      const share = Math.min(1, way + Math.sin(way * 19) * 0.02)
      if (problem && share > 0.58) { clearInterval(timer); stop(new Error(problem)) } else if (way >= 1) { clearInterval(timer); done(file.name) } else onProgress(Math.max(0, share))
    }, 90)
    signal.addEventListener("abort", () => clearInterval(timer))
  })
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ maxFiles = 8, concurrency = 2, breaks = true }: { maxFiles?: number; concurrency?: number; breaks?: boolean }) {
  const t = useT()
  const box = React.useRef<HTMLDivElement>(null)
  const broken = React.useRef(new Set<string>())
  const lost = t("The connection broke off", "连接断了")
  const [upload] = React.useState(() => pretendUpload(420, (file) => (/survey|勘测/.test(file.name) && !broken.current.has(file.name) ? (broken.current.add(file.name), lost) : undefined)))
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <FileDrop
        ref={box}
        accept=".pdf,.xlsx,image/*"
        maxSize={20 * MB}
        defaultFiles={[{ name: t("mountain lake.jpg", "山间湖泊.jpg"), size: 3.1 * MB, url: pictures.lake() }]}
        upload={breaks ? upload : pretendUpload(420)}
        {...{ maxFiles, concurrency }}
      />
      <Button variant="ghost" size="sm" className="pointer-coarse:min-h-11" onClick={() => letGo(box.current, samples(t))}>{t("No files at hand? Let go of these four", "手边没有文件？放四个试试")}</Button>
    </div>
  )
}

function Worst() {
  const t = useT()
  const names = ["Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichen.numbers", t("What was said at the meeting about the new harbour wall, written down by three different people, second version, corrected.docx", "关于新防波堤的会议上每个人说了什么，由三个人分别记录，合并后的第二版，已经校对过了.docx"), "a.c", "README", "IMG_2041.HEIC", "voice memo 14.m4a", "backup-2026-11-30.tar.gz", "schema.sql"]
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <FileDrop upload={async () => {}} accept=".pdf,.docx,.xlsx,.pptx,.numbers,.key,.txt,.md,image/*,video/*,audio/*" maxSize={2048 * MB} maxFiles={100} defaultFiles={Array.from({ length: 40 }, (_, i) => ({ name: i < 8 ? names[i]! : \`scan \${i}.png\`, size: 1200 + (i * 7919) ** 2 % (900 * MB) }))} />
      <FileDrop disabled upload={async () => {}} />
    </div>
  )
}

/** Every state a row can be in, and what was turned away. */
function States() {
  const t = useT()
  const box = React.useRef<HTMLDivElement>(null)
  const [upload] = React.useState((): FileDropProps["upload"] => (file, { onProgress }) => new Promise((done, stop) => {
    if (file.size < MB) return done("")
    onProgress(file.type.startsWith("image") ? 0.64 : 0.27)
    if (file.name.endsWith("pdf")) stop(new Error(t("The connection broke off", "连接断了")))
    if (file.name.endsWith("docx")) stop(new TypeError("Failed to fetch"))
  }))
  const once = React.useRef(false)
  React.useEffect(() => {
    if (once.current) return
    once.current = true
    letGo(box.current, [
      pretend(t("tide tables 2027.xlsx", "2027 年潮汐表.xlsx"), 0.4 * MB, ""),
      pretend(t("Harbour wall survey, second round, final version.pdf", "港口防波堤勘测报告（第二轮修改后的最终版）.pdf"), 9.6 * MB, "application/pdf"),
      pretend(t("letter to the council.docx", "致委员会的信.docx"), 1.2 * MB, ""),
      photo(t("lighthouse at dusk.jpg", "黄昏的灯塔.jpg"), 4.2 * MB, "dusk"),
      pretend(t("notes.pptx", "汇报.pptx"), 6 * MB, ""),
      photo(t("two pots.jpg", "两件陶器.jpg"), 2.2 * MB, "pots"),
      pretend(t("drone flight over the pier.mov", "无人机飞越码头.mov"), 212 * MB, "video/quicktime"),
      pretend(t("all photographs of the summer.jpg", "整个夏天的照片.jpg"), 64 * MB, "image/jpeg"),
    ])
    // Once: the words do not change while this is shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <div className="w-full max-w-md"><FileDrop ref={box} upload={upload} accept=".pdf,.xlsx,.docx,.pptx,image/*" maxSize={20 * MB} maxFiles={8} concurrency={3} /></div>
}

/** Nothing moves here until the test says so, through \`window.server\`. */
function One() {
  const [files, setFiles] = React.useState("")
  const [upload] = React.useState((): FileDropProps["upload"] => (file, { onProgress, signal }) => new Promise((done, stop) => {
    const server = ((window as unknown as { server: Record<string, unknown> }).server ??= {})
    server[file.name] = { onProgress, done, fail: (why: string) => stop(new Error(why)), signal }
  }))
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <FileDrop upload={upload} accept=".txt,image/*" maxSize={2000} maxFiles={4} concurrency={2} onFilesChange={(list) => setFiles(list.map((f) => \`\${f.name}:\${f.status}\`).join(" "))} />
      <output data-testid="files">{files}</output>
    </div>
  )
}

/** Stands in a form row. \`then.txt\` gets an answer that can only be waited for, and \`throw.txt\` none at all. */
function Form() {
  const [sent, setSent] = React.useState("")
  const [pasted, setPasted] = React.useState(0)
  const [wrong, setWrong] = React.useState(false)
  const [off, setOff] = React.useState(false)
  const [calls, setCalls] = React.useState<string[]>([])
  const [upload] = React.useState((): FileDropProps["upload"] => (file) => {
    setCalls((all) => [...all, file.name])
    if (file.name.startsWith("throw")) throw new Error("Not signed in")
    return { then: (done: (id: string) => void) => done(\`id of \${file.name}\`) } as Promise<string>
  })
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setSent([...new FormData(event.currentTarget)].map(([key, value]) => \`\${key}=\${String(value)}\`).join("&") || "nothing")
      }}
    >
      <FormRow label="Attachments" required hint="Plans and photos." error={wrong ? "Add at least one file." : undefined}>
        {(control) => <FileDrop {...control} name="files" accept=".txt" upload={upload} defaultFiles={[{ name: "old.txt", size: 10, result: "id of old.txt" }]} disabled={off} onPaste={() => setPasted((n) => n + 1)} />}
      </FormRow>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" variant="outline" className="pointer-coarse:min-h-11">Send</Button>
        <Button size="sm" variant="outline" className="pointer-coarse:min-h-11" onClick={() => setWrong((w) => !w)}>Complain</Button>
        <Button size="sm" variant="outline" className="pointer-coarse:min-h-11" onClick={() => setOff((o) => !o)}>Lock</Button>
      </div>
      <output data-testid="sent">{sent}</output>
      <output data-testid="pasted">{pasted}</output>
      <output data-testid="calls">{calls.join(",")}</output>
    </form>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <div className="w-full max-w-md"><FileDrop upload={pretendUpload(400)} accept=".pdf,image/*" maxSize={20 * MB} maxFiles={10} /></div>,
  states: () => <States />,
  one: () => <One />,
  form: () => <Form />,
  rtl: () => <div dir="rtl" className="w-full"><One /></div>,
}
`;export{e as default};
