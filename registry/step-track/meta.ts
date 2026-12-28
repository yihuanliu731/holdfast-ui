import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "step-track",
  title: { en: "Step track", zh: "步骤条" },
  summary: {
    en: "Shows where somebody is in a form of several steps. Going on, the colour runs along the line and opens the next dot. Without room for a row it becomes one line that opens.",
    zh: "告诉填表的人走到第几步。往下走时，颜色顺着连线流过去，把下一个圆点撑开；窄屏收成一行「第 2 步，共 5 步」，点开看全部。",
  },
  group: "arrange",
  requires: [],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "Three to eight steps that people fill in one after the other: opening an account, an order, a request.", zh: "三到八步、要人依次填写的流程：开户、下单、申请。" },
    { en: "When going back to change something is normal.", zh: "填到一半常要回头改的流程。" },
  ],
  whenNotToUse: [
    { en: "Work a machine does by itself. Use `run-timeline`.", zh: "机器自己在跑的任务，用 `run-timeline`。" },
    { en: "Pages that can be visited in any order. Those are tabs.", zh: "可以随便先看哪一页的，用标签页。" },
  ],
  usage: `import { StepTrack } from "@/components/holdfast-ui/step-track"

<StepTrack
  current={step}
  onStepSelect={setStep}
  steps={[
    { id: "account", title: "Account" },
    { id: "papers", title: "Papers", description: "3 of 5 uploaded", progress: 0.6 },
    { id: "review", title: "Review" },
  ]}
/>`,
  props: [
    {
      of: "StepTrack",
      items: [
        { name: "steps", type: "Step[]", description: { en: "Each has `id`, `title`, and if you like `description`, `status` (`error` or `skipped`) and `progress` from 0 to 1.", zh: "每一步有 `id`、`title`，可选 `description`、`status`（`error` 出错，`skipped` 跳过）和 0 到 1 的 `progress`。" } },
        { name: "current", type: "string | null", description: { en: "The id of the step the person is in. `null` when all of them are done. An id that is none of the steps counts as not started.", zh: "现在在哪一步，传它的 id。全部完成时传 `null`，传了不存在的 id 就当作还没开始。" } },
        { name: "onStepSelect", type: "(id: string) => void", description: { en: "Makes steps pressable. Without it the track only shows the way.", zh: "传了就能点某一步跳过去，不传就只展示进度。" } },
        { name: "canSelect", type: "(step: Step, index: number) => boolean", default: "steps behind", description: { en: "Which steps can be pressed. At first, the ones already behind.", zh: "哪些步骤可以点。默认只能点已经走过的。" } },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: { en: "A row turns into one line that opens when there is no room for it.", zh: "横排还是竖排。横排放不下时，收成一行，点开看全部。" } },
        { name: "labels", type: "{ steps, place, now, finished, ahead, done, current, todo, error, skipped }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", does: { en: "From one step that can be pressed to the next.", zh: "在可以点的步骤之间移动。" } },
    { keys: "Enter / Space", does: { en: "Goes to that step. On a narrow screen: opens the list.", zh: "跳到那一步；窄屏时打开全部步骤。" } },
  ],
  reducedMotion: { en: "Line, dot and tick are in their new place at once.", zh: "连线、圆点和勾直接到位。" },
  knobs: [
    { prop: "orientation", kind: "choice", options: ["horizontal", "vertical"], default: "horizontal", label: { en: "Direction", zh: "方向" } },
    { prop: "pressable", kind: "toggle", default: true, label: { en: "Can go back", zh: "能点回去" } },
    { prop: "trouble", kind: "toggle", default: false, label: { en: "A step with an error", zh: "有一步出错" } },
    { prop: "skip", kind: "toggle", default: false, label: { en: "A step skipped", zh: "跳过一步" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
