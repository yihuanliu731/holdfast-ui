import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "sortable-list",
  title: { en: "Sortable list", zh: "拖动排序" },
  summary: {
    en: "Take a row by its grip and it lifts off the list. The others make room, and it lands flat where you let go. Or press the grip once, and buttons at the end of the row move it. Rows can also move between two lists.",
    zh: "抓住一行，它会从列表上抬起来，其他行弹着让位，松手时落下压平。不想拖就点一下抓手，用行尾的按钮移动。也能在两个列表之间搬。",
  },
  group: "arrange",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "An order that people decide: priorities, steps, menu entries, columns of a report.", zh: "顺序由人来定：优先级、步骤、菜单项、报表里的列。" },
    { en: "Moving things between a few short lists, such as this week and later.", zh: "在几个短列表之间搬东西，比如「本周」和「以后」。" },
  ],
  whenNotToUse: [
    { en: "The order follows from the data, such as a date or an amount. Use `data-grid` and sort by the column.", zh: "顺序由数据决定，比如按日期、按金额，用 `data-grid` 点表头排序。" },
    { en: "Folders inside folders. Use `tree-view`.", zh: "文件夹套文件夹时，用 `tree-view`。" },
  ],
  usage: `import { SortableList } from "@/components/holdfast-ui/sortable-list"

<SortableList
  label="Priorities"
  items={tasks}
  itemKey={(task) => task.id}
  itemLabel={(task) => task.name}
  onReorder={async (next) => { await api.saveOrder(next); setTasks(next) }}
>
  {(task) => <TaskRow task={task} />}
</SortableList>`,
  props: [
    {
      of: "SortableList",
      items: [
        { name: "label", type: "string", description: { en: "Names the list for screen readers.", zh: "列表的名字，给读屏软件念。" } },
        { name: "items", type: "Item[]", description: { en: "The items, in order. Inside a `SortableGroup` they come from there.", zh: "按顺序排好的条目。放在 `SortableGroup` 里时由它给。" } },
        { name: "itemKey", type: "(item: Item) => string", description: { en: "What tells one item from another.", zh: "每一项不重复的标识。" } },
        { name: "itemLabel", type: "(item: Item) => string", description: { en: "The name of an item, read out while it moves.", zh: "这一项叫什么，移动时读屏会念。" } },
        { name: "children", type: "(item, { index, held }) => ReactNode", description: { en: "Draws one item. The grip in front of it is already there.", zh: "画出一项的内容，前面的抓手已经有了。" } },
        { name: "onReorder", type: "(items, move) => void | Promise", description: { en: "Once, when something was put down in a new place. If the promise fails, everything slides back and the reason is shown.", zh: "放到新位置后调用一次。返回的 promise 失败时，全部滑回原位并写出原因。" } },
        { name: "locked", type: "(item: Item) => boolean", description: { en: "Items that keep their number whatever moves around them.", zh: "不可移动的项，别人怎么动它都留在原来的名次。" } },
        { name: "list", type: "string", description: { en: "Which of the group’s lists this one shows.", zh: "放在 `SortableGroup` 里时，显示哪个列表。" } },
        { name: "empty", type: "ReactNode", description: { en: "Shown in a list without items.", zh: "列表里没有东西时显示。" } },
        { name: "maxHeight", type: "number | string", description: { en: "As high as this, then it scrolls inside. Dragging near an edge scrolls by itself.", zh: "最高这么高，再多就在里面滚动。拖到边上会自动滚。" } },
        { name: "labels", type: "{ grip, help, moveUp, moveDown, moveTo, locked, place, taken, down, back, failed, empty }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
      ],
    },
    {
      of: "SortableGroup",
      items: [
        { name: "lists", type: "Record<string, Item[]>", description: { en: "All lists between which items can move, by name.", zh: "可以互相拖的所有列表，按名字放在一起。" } },
        { name: "onReorder", type: "(lists, move) => void | Promise", description: { en: "Once, with all the lists as they are now.", zh: "放下后调用一次，给出所有列表的新样子。" } },
        { name: "labels", type: "{ grip, help, moveUp, moveDown, moveTo, locked, place, taken, down, back, failed, empty }", description: { en: "Replace the built-in texts for all of them.", zh: "一起换掉这些列表自带的文字。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Space / Enter", does: { en: "On a grip: picks the item up, and puts it down again.", zh: "在抓手上：抓起，再按一次放下。" } },
    { keys: "Click / tap", does: { en: "On a grip, without dragging: the same. While the item is picked up, buttons at the end of its row move it by one, or into the next list. Pressed somewhere else, it goes back.", zh: "在抓手上点一下、不拖动：也是抓起，再点一下放下。抓起后，行尾有按钮可以上移、下移，或移到另一个列表。点到别处就放回原处。" } },
    { keys: "Tab", does: { en: "While an item is picked up: to the buttons at the end of its row.", zh: "抓起后：走到行尾的按钮。" } },
    { keys: "↑ ↓", does: { en: "Moves the item by one.", zh: "上移或下移一位。" } },
    { keys: "Home / End", does: { en: "Moves it to the first or last place.", zh: "移到最前或最后。" } },
    { keys: "← →", does: { en: "In a group: moves it to the list beside.", zh: "有几个列表时：移到旁边那个列表。" } },
    { keys: "Escape", does: { en: "Puts it back where it was, also in the middle of a drag.", zh: "放回原处，拖到一半也可以。" } },
  ],
  reducedMotion: { en: "Rows change places at once. Nothing lifts, swings or springs.", zh: "各行直接到位，不抬起、不倾斜、不回弹。" },
  knobs: [
    { prop: "lists", kind: "choice", options: ["one", "two"], default: "one", label: { en: "Lists", zh: "列表数" } },
    { prop: "pinned", kind: "toggle", default: true, label: { en: "Lock the first task", zh: "锁住第一项" } },
    { prop: "fail", kind: "toggle", default: false, label: { en: "Saving fails", zh: "让保存失败" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
