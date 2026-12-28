import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "avatar-stack",
  title: { en: "Avatar stack", zh: "头像叠" },
  summary: {
    en: "Overlapping faces. The one you point at is lifted, its neighbours make way in a wave, and one name tag glides along. The gaps between them are cut out, so they fit any background.",
    zh: "叠在一起的头像。指到谁，谁就抬起来，旁边的人像波浪一样让开，名字牌滑着跟过去。头像之间的缝是挖出来的，放在什么底色上都对。",
  },
  group: "arrange",
  requires: ["avatar", "popover"],
  uses: [],
  npm: ["@base-ui/react", "cn"],
  whenToUse: [
    { en: "Who is in a project, on a page or in a call, where there is little room.", zh: "地方不大，又要让人知道谁在项目里、谁在看这一页。" },
    { en: "People who come and go while the page is open.", zh: "页面开着的时候，会有人进进出出。" },
  ],
  whenNotToUse: [
    { en: "One person. Use the plain `avatar`, with the name beside it.", zh: "只有一个人时，用普通的 `avatar`，旁边写上名字。" },
    { en: "Choosing people. Use `search-select`.", zh: "要挑人时，用 `search-select`。" },
  ],
  usage: `import { AvatarStack } from "@/components/holdfast-ui/avatar-stack"

<AvatarStack
  label="On this page"
  people={[
    { id: "1", name: "Ada Park", src: "/ada.jpg", status: "online" },
    { id: "2", name: "林夏", status: "busy", note: "In a meeting" },
  ]}
/>`,
  props: [
    {
      of: "AvatarStack",
      items: [
        { name: "people", type: "Person[]", description: { en: "The first one lies on top. Each has `id`, `name`, and if you like `src`, `status` (`online`, `busy`, `away`, `offline`) and `note`.", zh: "第一个在最上面。每人有 `id`、`name`，可选 `src`（照片）、`status`（`online` 在线、`busy` 忙碌、`away` 离开、`offline` 不在线）和 `note`（名单里名字下面的一句话）。" } },
        { name: "max", type: "number", default: "5", description: { en: "How many are shown. The rest become a number.", zh: "最多显示几个，其余的写成数字。" } },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: { en: "24, 32 or 40 px.", zh: "24、32 或 40 像素。" } },
        { name: "label", type: "string", description: { en: "Who these people are, for screen readers and above the list: \"Watching now\".", zh: "这些人是谁，比如「正在看这一页」。读屏会念，名单上方也会显示。" } },
        { name: "onPersonSelect", type: "(person: Person) => void", description: { en: "Makes the rows of the list pressable.", zh: "传了之后，名单里的每一行可以点。" } },
        { name: "labels", type: "{ people, all, joined, left, online, busy, away, offline }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "← →", does: { en: "From one face to the next, with its name.", zh: "在头像之间移动，并显示名字。" } },
    { keys: "Enter / Space", does: { en: "Opens the list of everybody.", zh: "打开全部名单。" } },
    { keys: "Escape", does: { en: "Closes the list, or puts the name away.", zh: "关掉名单，或收起名字。" } },
  ],
  reducedMotion: { en: "The lifted face and its name are there at once. People who join or leave appear and disappear without shrinking.", zh: "抬起和名字直接到位；有人加入、离开时直接出现、消失。" },
  knobs: [
    { prop: "max", kind: "range", min: 2, max: 8, step: 1, default: 5, label: { en: "Shown at most", zh: "最多显示" } },
    { prop: "size", kind: "choice", options: ["sm", "default", "lg"], default: "lg", label: { en: "Size", zh: "大小" } },
    { prop: "status", kind: "toggle", default: true, label: { en: "Status", zh: "在线状态" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
