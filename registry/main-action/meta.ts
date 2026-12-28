import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "main-action",
  title: { en: "Main action", zh: "新建按钮" },
  summary: {
    en: "The one button that makes something new. On a wide screen it stands in the title row, on a phone it floats at the thumb and folds to its icon while the page scrolls. A press, and the button itself grows into the form.",
    zh: "这一屏唯一的「新建」。宽屏上站在标题那一行，手机上浮在拇指边，往下滚时缩成图标。点一下，按钮自己长成要填的那张表单。",
  },
  group: "control",
  requires: ["button", "dialog"],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "The page is a list, and people come to add to it: orders, notes, events.", zh: "这一页是个列表，大家常来往里加东西：订单、笔记、日程。" },
    { en: "Once per screen, for the thing that is done most.", zh: "一屏只放一个，给最常做的那件事。" },
  ],
  whenNotToUse: [
    { en: "To delete, to archive, or anything else that takes something away. That never floats. Use `confirm` or `hold-button`.", zh: "删除、归档，和一切会拿走东西的事。它们永远不浮着，用 `confirm` 或 `hold-button`。" },
    { en: "Several actions of the same weight. Use `action-bar`.", zh: "几个差不多重要的操作，用 `action-bar`。" },
    { en: "To save or send a form. Use `async-button`, at the end of the form.", zh: "保存、提交表单，用 `async-button`，放在表单末尾。" },
  ],
  usage: `import { PlusIcon } from "lucide-react"
import { MainAction, mainActionSpace } from "@/components/holdfast-ui/main-action"

<main className={mainActionSpace}>
  <header className="flex items-center gap-3">
    <h1 className="flex-1">Orders</h1>
    {/* Not allowed to? Then it is not there. */}
    <MainAction label="New order" icon={<PlusIcon />} hidden={!canCreate}>
      {(close) => <OrderForm onSaved={close} />}
    </MainAction>
  </header>
  <OrderList />
</main>`,
  props: [{
    of: "MainAction",
    items: [
      { name: "label", type: "string", description: { en: "What it makes: \"New order\". It is also the title of the panel.", zh: "新建什么，比如「新建订单」。也是展开后那张面板的标题。" } },
      { name: "icon", type: "ReactNode", description: { en: "All that is left of it while the page scrolls down.", zh: "往下滚动时只剩它。" } },
      { name: "onSelect", type: "() => unknown", description: { en: "Without `items` or `children`: what a press does. Return a promise, and the button turns until it is done.", zh: "不给 `items` 和 `children` 时，点一下做什么。返回 promise 时，按钮会转到做完为止。" } },
      { name: "children", type: "(close: () => void) => ReactNode", description: { en: "A short form. The button grows into a panel with it. Call `close` when it is saved.", zh: "一张简短的表单。按钮会长成装着它的面板，存好以后调用 `close`。" } },
      { name: "items", type: "MainActionItem[]", description: { en: "Two to six kinds of new things: `{ id, label, icon?, onSelect }`. The button unrolls into them.", zh: "能新建的东西有二到六种时传：`{ id, label, icon?, onSelect }`。按钮会展开成这几行。" } },
      { name: "hidden", type: "boolean", default: "false", description: { en: "Nothing can be made here: it is not there. There is no greyed out version.", zh: "这里不能新建时传，它就不出现。没有灰掉的样子。" } },
      { name: "floatBelow", type: "number", default: "640", description: { en: "Narrower than this, in px, it floats in the bottom corner. `Infinity` for always, 0 for never.", zh: "屏幕窄于多少像素时浮到角落里。传 `Infinity` 总是浮着，传 0 从不浮。" } },
      { name: "panelClassName", type: "string", description: { en: "For the panel, for example `w-md`.", zh: "加在面板上的类名，比如 `w-md`。" } },
      { name: "container", type: "RefObject<HTMLElement | null>", description: { en: "Where the panel is drawn, instead of over the whole page. The page around it then stays in use.", zh: "面板画在哪个元素里，默认盖在整页上。传了以后，外面的页面仍然能用。" } },
      { name: "labels", type: "{ close }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter / Space", does: { en: "Opens the panel at once, with the focus in the first field or on the first line.", zh: "直接打开，焦点落在第一个输入框或第一行。" } },
    { keys: "↑ ↓", does: { en: "Through the list, when there is one.", zh: "有几种可选时，上下移动。" } },
    { keys: "Escape", does: { en: "Closes it. The focus goes back to the button.", zh: "关掉，焦点回到按钮。" } },
  ],
  reducedMotion: { en: "The panel is there and gone at once, and the words leave the button without sliding.", zh: "面板直接出现、直接消失，按钮上的文字也不滑动。" },
  knobs: [
    { prop: "opens", kind: "choice", options: ["form", "list", "nothing"], default: "form", label: { en: "Opens", zh: "点开是" } },
    { prop: "hidden", kind: "toggle", default: false, label: { en: "Not allowed", zh: "不能新建" } },
  ],
  credits: [
    { name: "Material 3, Floating action button", url: "https://m3.material.io/components/floating-action-button/guidelines", note: { en: "The rules: one per screen, only for making something, folded while scrolling, never over the last row.", zh: "规矩来自这里：一屏一个、只用来新建、滚动时收起、不挡最后一行。" } },
  ],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
