import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "question-card",
  title: { en: "Question card", zh: "提问卡" },
  summary: {
    en: "A card for an agent that stops to let you choose. Number keys answer, each answered question slides up into a one-line record that can be reopened, and there is room for an answer of your own.",
    zh: "agent 停下来让你选一个时的卡片。按数字键就能答，答过的题滑上去变成一行记录，点那一行可以重选，也能自己写答案。",
  },
  group: "agent",
  requires: ["button", "card", "input"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "An agent cannot go on until a person picks between a few ways.", zh: "agent 得等人在几条路里挑一条才能往下做。" },
    { en: "Two to five related questions that are quicker to answer one after the other than to type out.", zh: "两到五个相关的问题，逐个点比打一段话快。" },
  ],
  whenNotToUse: [
    { en: "Yes or no to a command or a change. Use `approval-card`.", zh: "问的是某条命令、某个改动批不批，用 `approval-card`。" },
    { en: "A setting the person opened themselves. Use `segmented` or a form.", zh: "人自己打开的设置项，用 `segmented` 或表单。" },
  ],
  usage: `import { QuestionCard } from "@/components/holdfast-ui/question-card"

<QuestionCard
  questions={[{ id: "db", ask: "Which database?", other: true, options: [
    { value: "pg", label: "Postgres", recommended: "the project already runs it." },
    { value: "sqlite", label: "SQLite", detail: "One file, no server." },
  ] }]}
  onAnswer={(answers) => agent.reply(answers)}
  onLater={() => agent.park()}
/>`,
  props: [
    {
      of: "QuestionCard",
      items: [
        { name: "questions", type: "{ id, ask, why?, options: { value, label, detail?, recommended? }[], many?, other? }[]", description: { en: "Asked one after the other. `recommended` is the sentence that says why. `many` allows several choices, `other` adds a field for one's own words.", zh: "按顺序一题一题问。`recommended` 写推荐的理由。`many` 可多选，`other` 加一个自己填的框。" } },
        { name: "onAnswer", type: "(answers: Record<id, { values, other? }>) => unknown", description: { en: "Called once all are answered. Return a promise to show the answer on its way; reject it to allow a retry.", zh: "全部答完后调用。返回 promise 会显示提交中，reject 就能重试。" } },
        { name: "onLater", type: "() => void", description: { en: "Shows “Answer later”, which folds the card into one line. What was chosen or typed stays.", zh: "传了就有「稍后回答」，卡片收成一行；选过、打过的都还在。" } },
        { name: "labels", type: "Partial<labels>", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "1 – 9", does: { en: "Chooses that option, while the focus is in the card. In the text field they are just digits.", zh: "焦点在卡片里时直接选第几项；在输入框里就是普通数字。" } },
    { keys: "↑ ↓", does: { en: "Between the options and the text field.", zh: "在选项和输入框之间移动。" } },
    { keys: "Space", does: { en: "Where several may be chosen: ticks an option.", zh: "多选题里勾选或取消。" } },
    { keys: "Enter", does: { en: "Chooses. Where several may be chosen, or in the text field: hands in.", zh: "选中。多选题和输入框里是提交。" } },
    { keys: "Tab", does: { en: "Through the records, options and buttons. A new card never takes focus by itself.", zh: "依次到记录行、选项和按钮。新卡片出现时不抢焦点。" } },
  ],
  reducedMotion: { en: "Records, questions and the folded line are simply there. The waiting dot stands still.", zh: "记录、下一题、收起的一行都直接到位，圆点不闪。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 900, label: { en: "Takes", zh: "耗时" } },
    { prop: "later", kind: "toggle", default: true, label: { en: "Offer “answer later”", zh: "提供「稍后回答」" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
