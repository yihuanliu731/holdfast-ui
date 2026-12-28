// The first screen: one scene. Updates arrive by the box and every one is taken. The button that is
// yours stays where it is.
import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { cn } from "cn"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { Button, buttonVariants } from "@/components/ui/button"
import { CLI } from "../../config"
import { href, useT } from "../../lib/i18n"
import { Courier } from "./courier"
import { Grip } from "./grip"
import { Voice } from "./parts"
import { say } from "./world"

const COMMAND = `${CLI} init`

function Install() {
  const t = useT()
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => { if (!copied) return; const id = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(id) }, [copied])
  return (
    <Button variant="ghost" aria-label={copied ? t("Copied", "复制好了") : `${t("Copy", "复制")} ${COMMAND}`} onClick={async () => { try { await navigator.clipboard.writeText(COMMAND); setCopied(true) } catch { /* Not allowed here; the text can still be read. */ } }} className="command">
      <code>{COMMAND}</code>{copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
    </Button>
  )
}

export function Play() {
  const t = useT(), locale = useLocale()
  // To the courier, and in one line what this is about.
  React.useEffect(() => { const id = setTimeout(() => say("grip", document.documentElement.classList.contains("dark") ? t("Mine… zzz", "我的……呼……") : t("Keep them coming.", "来者不拒。"), 4200), 1400); return () => clearTimeout(id) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="play toon" data-locale={locale}>
      <div className="copy">
        <div className="title">
          {/* holdfast-ui-ignore H6: headline of a landing page */}
          <h1 className="font-display">{locale === "zh" ? <><span>更新照收，</span><span><mark>你改的</mark>谁也别想动</span></> : <><span>Take every update. </span><span>Keep every <mark>edit</mark>.</span></>}</h1>
        </div>
        <p>{locale === "zh" ? ["55 个 React 组件，", "源码放进你的项目，随便改。", "原版更新了，一条命令合进来。"].map((part) => <span key={part}>{part}</span>) : "55 React components whose source is yours to change. One command merges upstream updates."}</p>
        <div className="do">
          <a href={href(locale, "components/")} className={cn(buttonVariants(), "look")}>{t("See the components", "看组件")}</a>
          <Install />
        </div>
      </div>
      <div className="cast"><Grip /><Courier /></div>
      <Voice />
    </section>
  )
}
