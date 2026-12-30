const n=`import * as React from "react"
import { BoldIcon, CircleIcon, CodeIcon, HandIcon, ItalicIcon, LinkIcon, MousePointer2Icon, PenToolIcon, SquareIcon, StrikethroughIcon, TableIcon, TypeIcon, UnderlineIcon } from "lucide-react"

import { Button } from "@/registry/base-nova/ui/button"
import { Tip, TipGroup } from "@/registry/base-nova/components/holdfast-ui/tip-group"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const bar = "flex w-max max-w-full gap-0.5 rounded-xl bg-card p-1 shadow-sm ring-1 ring-foreground/8 dark:bg-foreground/6"

function Grid() {
  return (
    <svg viewBox="0 0 176 72" aria-hidden className="block w-44 bg-background/12">
      {[0, 1, 2].map((row) => [0, 1, 2, 3].map((col) => <rect key={\`\${row}\${col}\`} x={10 + col * 40} y={10 + row * 18} width={36} height={14} rx={3} className={row ? "fill-background/20" : "fill-background/50"} />))}
    </svg>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ side = "top", delay = 450 }: { side?: "top" | "bottom"; delay?: number }) {
  const t = useT()
  const tools = [
    { id: "bold", icon: <BoldIcon />, content: t("Bold", "加粗"), keys: "⌘B" },
    { id: "italic", icon: <ItalicIcon />, content: t("Italic", "斜体"), keys: "⌘I" },
    { id: "under", icon: <UnderlineIcon />, content: t("Underline", "下划线"), keys: "⌘U" },
    { id: "strike", icon: <StrikethroughIcon />, content: t("Strikethrough", "删除线"), keys: "⌘ ⇧ X" },
    { id: "code", icon: <CodeIcon />, content: t("Code", "代码") },
    { id: "link", icon: <LinkIcon />, content: t("Link", "链接"), keys: "⌘K", description: t("Select words and paste an address: they become a link.", "先选中文字，再粘贴网址，会自动变成链接。") },
    { id: "table", icon: <TableIcon />, content: t("Table", "表格"), figure: <Grid />, description: t("Paste one, and its columns stay.", "粘贴进来的，列会保留。") },
  ]
  return (
    <div className="grid w-full max-w-xl grid-cols-1 place-items-center pt-24 pb-16">
      <TipGroup side={side} delay={delay}>
        <div role="toolbar" aria-label={t("Text", "文字")} className={\`\${bar} flex-wrap\`}>
          {tools.map(({ id, icon, ...tip }) => (
            <Tip key={id} {...tip}><Button variant="ghost" size="icon-lg" aria-label={tip.content} className="dark:hover:bg-foreground/10 pointer-coarse:size-11">{icon}</Button></Tip>
          ))}
        </div>
      </TipGroup>
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-24 pt-24">
      <TipGroup delay={0}>
        <div className="flex justify-between">
          <Tip content="Donaudampfschifffahrtsgesellschaftskapitänsmütze" keys="⌃ ⌥ ⇧ ⌘ F12"><Button variant="outline">{t("Left edge", "最左边")}</Button></Tip>
          <Tip content={t("OK", "好")}><Button variant="outline">{t("Short", "最短")}</Button></Tip>
          <Tip content={t("Everything that this button does, told at such a length that nobody will read it to the end", "把这个按钮会做的每一件事都写出来，写得长到没有人会读完")} description={t("And then another two sentences on top. They break into lines, and the tip stays inside the window.", "后面还要再加两句话。放不下会换行，提示始终留在窗口里。")}><Button variant="outline">{t("Right edge", "最右边")}</Button></Tip>
        </div>
      </TipGroup>
      <Side />
    </div>
  )
}

function Side() {
  const t = useT()
  const tools = [
    { id: "move", icon: <MousePointer2Icon />, content: t("Move", "移动"), keys: "V" },
    { id: "hand", icon: <HandIcon />, content: t("Hand", "抓手"), keys: "H", description: t("Or hold the space bar.", "也可以按住空格。") },
    { id: "pen", icon: <PenToolIcon />, content: t("Pen", "钢笔"), keys: "P" },
    { id: "text", icon: <TypeIcon />, content: t("Text", "文字"), keys: "T" },
    { id: "box", icon: <SquareIcon />, content: t("Rectangle", "矩形"), keys: "R" },
    { id: "ellipse", icon: <CircleIcon />, content: t("Ellipse", "椭圆"), keys: "O" },
  ]
  return (
    <TipGroup side="right" delay={0}>
      <div className={\`\${bar} flex-col\`}>
        {tools.map(({ id, icon, ...tip }) => <Tip key={id} {...tip}><Button variant="ghost" size="icon-lg" aria-label={tip.content} className="dark:hover:bg-foreground/10 pointer-coarse:size-11">{icon}</Button></Tip>)}
      </div>
    </TipGroup>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  one: () => {
    const [pressed, setPressed] = React.useState(0)
    return (
      <div className="flex flex-col items-center gap-4 self-center pt-24">
        <TipGroup>
          <div className={bar}>
            <Tip content="Bold" keys="⌘B"><Button variant="ghost" aria-label="Bold" onClick={() => setPressed((n) => n + 1)}><BoldIcon /></Button></Tip>
            <Tip content="Strikethrough" keys="⌘ ⇧ X"><Button variant="ghost" aria-label="Strikethrough"><StrikethroughIcon /></Button></Tip>
            <Tip content="Link" description="Paste an address."><Button variant="ghost" aria-label="Link"><LinkIcon /></Button></Tip>
          </div>
        </TipGroup>
        <output data-testid="pressed">{pressed}</output>
        <Button variant="outline">After</Button>
      </div>
    )
  },
}
`;export{n as default};
