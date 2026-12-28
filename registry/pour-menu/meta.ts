import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "pour-menu",
  title: { en: "Pour menu", zh: "水滴菜单" },
  summary: {
    en: "A menu and a select in one. Opened with a mouse or a finger, the sheet pours out of the button on a neck of water that thins and breaks; opened with a key, it is simply there.",
    zh: "菜单和下拉选择合成一件。用鼠标或手指打开时，白板从按钮里倒出来，中间的水颈越拉越细然后断开；用键盘打开则直接到位。",
  },
  group: "control",
  requires: [],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "A few actions behind one button, such as More on a file or a row.", zh: "一个按钮背后收着几个操作，比如文件或一行上的「更多」。" },
    { en: "One choice out of a short list that fits in a form row or a toolbar, such as how to deliver.", zh: "从不长的清单里选一个，放在表单里或工具栏上，比如配送方式。" },
  ],
  whenNotToUse: [
    { en: "A long list people have to search. Use `search-select`.", zh: "清单很长、要靠打字找的，用 `search-select`。" },
    { en: "Two to four choices that should all stay in sight. Use `segmented`.", zh: "两到四个选项、应该一直看得见的，用 `segmented`。" },
    { en: "Commands from anywhere on the page. Use `command-menu`.", zh: "在页面任何地方调出的命令，用 `command-menu`。" },
  ],
  usage: `import { PourMenu } from "@/components/holdfast-ui/pour-menu"

// Things to do.
<PourMenu label="More" items={[{ id: "rename", label: "Rename" }, { id: "delete", label: "Delete", danger: true }]} onSelect={(id) => run(id)} />

// One of several. The button shows which.
<PourMenu label="Delivery" name="delivery" value={way} onValueChange={setWay} options={[{ value: "standard", label: "Standard", detail: "3 to 5 days" }, { value: "express", label: "Express" }]} />`,
  props: [{
    of: "PourMenu",
    items: [
      { name: "label", type: "string", description: { en: "What the button of a menu says. In a choice or an icon button it is not drawn: it is the name for screen readers.", zh: "菜单按钮上的字。做选择或只放图标时不画出来，是读屏念的名字。" } },
      { name: "items", type: "{ id, label, icon?, hint?, danger?, disabled? }[]", description: { en: "Things to do. Give either this or `options`.", zh: "要做的操作。它和 `options` 二选一。" } },
      { name: "onSelect", type: "(id: string) => void", description: { en: "An action was chosen.", zh: "选了某个操作。" } },
      { name: "icon", type: "ReactNode", description: { en: "Drawn in place of the words, in a square button.", zh: "只画图标，按钮是正方形的。" } },
      { name: "options", type: "{ value, label, detail?, disabled? }[]", description: { en: "Things to choose one of. The chosen one is ticked and written on the button.", zh: "可选项。选中的打勾，并写在按钮上。" } },
      { name: "value", type: "string | null", description: { en: "The choice, when you keep it yourself.", zh: "自己管理选中值时传。" } },
      { name: "defaultValue", type: "string | null", default: "null", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始值。" } },
      { name: "onValueChange", type: "(value: string) => void", description: { en: "Another option was chosen.", zh: "换了选项。" } },
      { name: "name", type: "string", description: { en: "Sends the choice with a form.", zh: "随表单提交时的字段名。" } },
      { name: "required", type: "boolean", default: "false", description: { en: "The form is not sent without a choice.", zh: "没选就不能提交。" } },
      { name: "side", type: '"bottom" | "top"', default: '"bottom"', description: { en: "Which side it pours to. It turns round by itself where there is no room.", zh: "往哪边倒。放不下时自己换边。" } },
      { name: "align", type: '"start" | "end"', default: '"start"', description: { en: "Which edge of the button the sheet lines up with.", zh: "白板和按钮的哪条边对齐。" } },
      { name: "container", type: "HTMLElement | RefObject<HTMLElement | null>", default: "document.body", description: { en: "Where the sheet is put in the document.", zh: "白板挂在文档的哪个元素里。" } },
      { name: "modal", type: "boolean", default: "true", description: { en: "While it is open the page behind it neither scrolls nor takes presses.", zh: "打开时背后的页面不能滚动和点击。" } },
      { name: "labels", type: "{ choose, empty }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter / Space / ↓", does: { en: "Opens at once.", zh: "直接打开。" } },
    { keys: "↑ ↓ Home End", does: { en: "Moves through the options.", zh: "在选项间移动。" } },
    { keys: "A–Z", does: { en: "Goes to the option that starts so.", zh: "跳到这样开头的选项。" } },
    { keys: "Enter", does: { en: "Chooses, closes, and gives the focus back to the button.", zh: "选中并关闭，焦点回到按钮。" } },
    { keys: "Escape", does: { en: "Closes and changes nothing.", zh: "关闭，什么都不改。" } },
  ],
  reducedMotion: { en: "The sheet is there at once and gone at once. The same with forced colours.", zh: "白板直接出现、直接消失。系统强制配色时也一样。" },
  knobs: [
    { prop: "side", kind: "choice", options: ["bottom", "top"], default: "bottom", label: { en: "Side", zh: "方向" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [{ name: "liquid-glass by Bilal Abdullah Gürşen (MIT)", url: "https://github.com/bilalgursen/liquid-glass", note: { en: "The idea of a list that leaves its button on a neck, and the formula that gathers the pull at the neck.", zh: "列表带着一段颈子从按钮里出来的想法，以及让融合力集中在颈部的那条公式。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
