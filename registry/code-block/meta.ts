import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "code-block",
  title: { en: "Code block and terminal", zh: "代码块与终端" },
  summary: {
    en: "Code with a copy button and marked lines, and a terminal that follows the output, then folds the middle of a long run and marks the error lines.",
    zh: "带复制和标行的代码块；终端跟着输出走，跑完把长输出的中间折起来，出错的行标在旁边。",
  },
  group: "agent",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Code somebody will read or copy.", zh: "给人读、给人复制的代码。" },
    { en: "A command an agent runs, whose output arrives bit by bit and can be very long.", zh: "Agent 在跑的命令，输出一点点来，可能很长。" },
  ],
  whenNotToUse: [
    { en: "Two versions of a file. Use `diff-review`.", zh: "对比改动前后，用 `diff-review`。" },
    { en: "Code inside an answer written in Markdown. `answer-stream` draws it already.", zh: "Markdown 回答里的代码，`answer-stream` 自己会画。" },
    { en: "A command that waits for a yes. Use `approval-card`.", zh: "等人批准才跑的命令，用 `approval-card`。" },
  ],
  usage: `import { CodeBlock, Terminal } from "@/components/holdfast-ui/code-block"

function Result({ source, output, exitCode, stop }: { source: string; output: string; exitCode?: number; stop: () => Promise<void> }) {
  return (
    <>
      <CodeBlock filename="quote.ts" language="ts" code={source} highlight={[3, "5-8"]} />
      <Terminal command="pnpm test" output={output} exitCode={exitCode} onStop={stop} />
    </>
  )
}`,
  props: [
    {
      of: "CodeBlock",
      items: [
        { name: "code", type: "string", description: { en: "The code. This is what gets copied: no line numbers.", zh: "代码。复制的就是它，不带行号。" } },
        { name: "language", type: "string", description: { en: "For the built-in colouring of JavaScript-like and script-like languages. Unknown ones stay plain.", zh: "自带上色认常见的类 JavaScript 和脚本语言，认不出就不上色。" } },
        { name: "filename", type: "string", description: { en: "Shown above, and the name of the region.", zh: "显示在上面，也是读屏的名字。" } },
        { name: "highlight", type: "(number | string)[]", description: { en: "Lines to mark, from 1: `[3, \"5-8\"]`.", zh: "要标出的行，从 1 数：`[3, \"5-8\"]`。" } },
        { name: "wrap", type: "boolean", default: "false", description: { en: "Long lines wrap instead of scrolling sideways.", zh: "长行折到下一行，不横滚。" } },
        { name: "lines", type: "ReactNode[]", description: { en: "Your own highlighter: one node for each line.", zh: "接自己的高亮器：一行一个节点。" } },
        { name: "maxHeight", type: "number", description: { en: "Height before it scrolls, in pixels.", zh: "超过这个高度（像素）就滚。" } },
        { name: "labels", type: "object", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
      ],
    },
    {
      of: "Terminal",
      items: [
        { name: "command", type: "string", description: { en: "Stays at the top.", zh: "钉在顶上。" } },
        { name: "output", type: "string", description: { en: "Everything so far, with ANSI colours and carriage returns. It may only grow. Escape sequences other than colour are dropped.", zh: "到目前为止的全部输出，可以带 ANSI 颜色和 `\\r`。只增不改。颜色以外的转义序列会去掉。" } },
        { name: "exitCode", type: "number", description: { en: "Set when the command is over. Not 0 is a failure.", zh: "命令结束后传。不是 0 就算失败。" } },
        { name: "startedAt", type: "number", description: { en: "Milliseconds on the clock of `Date.now()`; the time counts from here.", zh: "`Date.now()` 那个钟上的毫秒数，用时从这里算。" } },
        { name: "endedAt", type: "number", description: { en: "Also says the command is over. Without an exit code it reads “Stopped”.", zh: "传了也算结束；没有退出码时显示「已停止」。" } },
        { name: "onStop", type: "() => unknown", description: { en: "Without it there is no stop button.", zh: "不传就没有停止按钮。" } },
        { name: "maxHeight", type: "number", default: "320", description: { en: "Height of the output before it scrolls, in pixels.", zh: "输出区超过这个高度（像素）就滚。" } },
        { name: "labels", type: "object", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", does: { en: "To the code or output, then the buttons.", zh: "走到代码或输出，再到按钮。" } },
    { keys: "↑ ↓ ← → Page Up / Page Down Home / End", does: { en: "Scrolls. End goes back to following the output.", zh: "滚动。按 End 回到跟着输出走。" } },
    { keys: "Enter / Space", does: { en: "Opens the folded middle, or jumps to the next error line.", zh: "展开中间，或跳到下一个出错的行。" } },
  ],
  reducedMotion: { en: "The middle folds at once.", zh: "中间直接收起。" },
  knobs: [
    { prop: "wrap", kind: "toggle", default: false, label: { en: "Wrap code", zh: "代码换行" } },
    { prop: "fail", kind: "toggle", default: true, label: { en: "The test run fails", zh: "测试失败" } },
    { prop: "maxHeight", kind: "range", min: 200, max: 480, step: 20, default: 320, label: { en: "Terminal height", zh: "终端高度" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
