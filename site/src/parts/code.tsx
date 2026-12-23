import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { useT } from "../lib/i18n"

// A few colours are enough to read code by, and cost the page no library.
const TOKEN = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(import|from|export|const|let|function|return|if|else|await|async|try|catch|finally|new|type|interface|extends|true|false|null|undefined)\b|(<\/?[A-Za-z][\w.]*|\/>)/g
const COLOURS = ["text-muted-foreground italic", "text-success", "text-info", "text-primary font-medium"]

export function highlight(code: string): React.ReactNode[] {
  const out: React.ReactNode[] = []
  let at = 0
  for (const match of code.matchAll(TOKEN)) {
    const kind = match.slice(1).findIndex((group) => group !== undefined)
    out.push(code.slice(at, match.index), <span key={match.index} className={COLOURS[kind]}>{match[0]}</span>)
    at = match.index + match[0].length
  }
  out.push(code.slice(at))
  return out
}

export function CopyButton({ text, label, className }: { text: string | (() => string); label?: string; className?: string }) {
  const t = useT()
  const [state, setState] = React.useState<"idle" | "done" | "failed">("idle")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    clearTimeout(timer.current)
    try {
      const value = typeof text === "string" ? text : text()
      if (!value) throw new Error("nothing to copy yet")
      await navigator.clipboard.writeText(value)
      setState("done")
    } catch {
      setState("failed")
    }
    timer.current = setTimeout(() => setState("idle"), 2000)
  }
  const said = state === "done" ? t("Copied", "已复制") : state === "failed" ? t("Could not copy. Select the text instead.", "没复制成，请手动选中。") : ""
  return (
    <>
      <Button variant="outline" size={label ? "default" : "icon-sm"} aria-label={label ? undefined : t("Copy", "复制")} onClick={copy} className={cn("shrink-0 bg-card", className)}>
        {state === "done" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        {label && (state === "idle" ? label : said)}
      </Button>
      <span role="status" className="sr-only">{said}</span>
    </>
  )
}

export function Code({ code, label, className, wrap, children }: { code: string; label: string; className?: string; wrap?: boolean; children?: React.ReactNode }) {
  return (
    <div className="relative min-w-0 rounded-xl bg-card ring-1 ring-foreground/8">
      <pre
        tabIndex={0}
        role="region"
        aria-label={label}
        className={cn("max-h-[28rem] overflow-auto rounded-xl p-4 pr-12 font-mono text-xs leading-5 focus-visible:outline-2 focus-visible:outline-ring sm:text-sm", wrap && "break-words whitespace-pre-wrap", className)}
      >
        <code>{children ?? highlight(code.trimEnd())}</code>
      </pre>
      <CopyButton text={code} className="absolute top-1.5 right-1.5" />
    </div>
  )
}

// No highlighting: in a shell command, words like `async` in a name are not keywords.
export function Command({ children, label }: { children: string; label: string }) {
  return <Code code={children} label={label} wrap>{children}</Code>
}
