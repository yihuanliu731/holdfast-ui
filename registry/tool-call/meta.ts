import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "tool-call",
  title: { en: "Tool calls", zh: "工具调用" },
  summary: {
    en: "The tools an agent has used, one row each, with their durations drawn on one shared time scale. Failures open with a retry; a finished run folds into one line.",
    zh: "Agent 用过的工具一行一个，用时画在同一条时间尺上；失败的那行自己打开、能重试，全部做完收成一行。",
  },
  group: "agent",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "An agent calls several tools while it answers, some at the same time, and people want to see what took how long.", zh: "Agent 回答时调了好几个工具，有的同时跑，人想知道时间花在哪。" },
    { en: "A call can fail and be tried again without starting the whole run over.", zh: "某一次调用可能失败，要单独重试。" },
  ],
  whenNotToUse: [
    { en: "A plan of steps known in advance. Use `run-timeline`.", zh: "事先就知道有哪几步的，用 `run-timeline`。" },
    { en: "The output of one shell command. Use `Terminal` from `code-block`.", zh: "只是一条命令的输出，用 `code-block` 里的 `Terminal`。" },
  ],
  usage: `import { ToolCalls, type ToolCall } from "@/components/holdfast-ui/tool-call"

const calls: ToolCall[] = [
  { id: "1", tool: "web_search", summary: "Searched the web for courier rates", startedAt: 0, endedAt: 1600, state: "done", input: { query: "parcel rates" } },
  { id: "2", tool: "sheet.read", summary: "Could not open the price sheet", startedAt: 300, endedAt: 1200, state: "failed", error: "The file is locked." },
]

function Ledger({ retry }: { retry: (id: string) => Promise<void> }) {
  return <ToolCalls calls={calls} onRetry={retry} />
}`,
  props: [{
    of: "ToolCalls",
    items: [
      { name: "calls", type: "ToolCall[]", description: { en: "`{ id, tool, icon?, summary, startedAt, endedAt?, state, error?, input?, output? }`. Times are in milliseconds on the clock of `Date.now()`. `summary` is one sentence for a person: present tense while running, past tense when done.", zh: "`{ id, tool, icon?, summary, startedAt, endedAt?, state, error?, input?, output? }`。时间是 `Date.now()` 那个钟上的毫秒数。`summary` 是给人看的一句话：进行中用现在时，做完用过去时。" } },
      { name: "onRetry", type: "(id: string) => unknown", description: { en: "Without it there is no retry button. Update the same call; its row stays and keeps the failed bar.", zh: "不传就没有重试按钮。更新同一条调用即可，行不变，失败那一段条也留着。" } },
      { name: "open", type: "boolean", description: { en: "Open or folded, when you keep it yourself.", zh: "自己管理开合时传。" } },
      { name: "defaultOpen", type: "boolean", description: { en: "Left out, it is open while something runs or has failed and folds when all is done, until the person opens or closes something.", zh: "不传时：进行中和有失败时打开，全部做完自动收起；人动过开合以后就不再替他动。" } },
      { name: "onOpenChange", type: "(open: boolean) => void", description: { en: "When it opens or folds.", zh: "开合时调用。" } },
      { name: "maxHeight", type: "number", default: "480", description: { en: "Height of the list before it scrolls, in pixels.", zh: "列表超过这个高度（像素）就在里面滚。" } },
      { name: "labels", type: "object", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "Through the header, the rows and what is open in them.", zh: "依次走过标题行、各行和打开的内容。" } },
    { keys: "Enter / Space", does: { en: "Opens or folds, at once.", zh: "打开或收起，直接到位。" } },
    { keys: "↑ ↓", does: { en: "Scrolls a long result that has the focus.", zh: "焦点在长结果上时滚动它。" } },
  ],
  reducedMotion: { en: "Rows open and fold at once and no bar travels. A running bar still grows, in steps.", zh: "开合直接到位，条不飞。进行中的条仍按时间一截截变长。" },
  knobs: [
    { prop: "fail", kind: "toggle", default: true, label: { en: "One call fails", zh: "有一个失败" } },
    { prop: "maxHeight", kind: "range", min: 200, max: 600, step: 20, default: 480, label: { en: "Height", zh: "高度" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
