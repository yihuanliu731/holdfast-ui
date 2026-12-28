import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "search-field",
  title: { en: "Search field", zh: "搜索框" },
  summary: {
    en: "One search field that says what it can find. Where there is no room it is an icon, and opens from there over what stands beside it. Results while typing, conditions as blocks, parts to search in, and what was searched for lately.",
    zh: "单独一个搜索框，写清能搜什么。地方不够时只剩一个图标，点一下从那里长开，盖住旁边的东西。边打边搜，条件变成词块，能换范围，记得最近搜过什么。",
  },
  group: "enter",
  requires: ["button", "combobox", "kbd"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Searching one list, one page or the whole product. Put it next to what it searches.", zh: "搜一个列表、一个页面，或整个产品。放在它搜的东西旁边。" },
    { en: "Toolbars that get narrow: it steps back to an icon by itself.", zh: "会变窄的工具栏：地方不够时它自己收成图标。" },
  ],
  whenNotToUse: [
    { en: "Several filters stand beside it. `filter-bar` has a search field of its own.", zh: "旁边还有好几个筛选条件的，用 `filter-bar`，它自带搜索框。" },
    { en: "Going anywhere by keyboard. That is `command-menu`.", zh: "用键盘去任何地方，用 `command-menu`。" },
    { en: "Choosing one value for a form. Use `search-select`.", zh: "在表单里挑一个值，用 `search-select`。" },
  ],
  usage: `import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/holdfast-ui/search-field"

<div className="flex items-center gap-2">
  <SearchField
    label="Search orders"
    placeholder="Order number, customer or city"
    scopes={[{ value: "all", label: "All orders", count: 1284 }, { value: "open", label: "To send", count: 12 }]}
    onSearch={async ({ text, tokens, scope }, signal) => {
      const found = await api.orders({ text, tokens, scope }, signal)
      if (signal.aborted) return // somebody has typed on
      setOrders(found)
      return found.length // shown in the field, and read out
    }}
    suggest={(text) => customers.filter((name) => name.includes(text)).map((name) => ({ id: name, field: "Customer", label: name }))}
    recent={recent}
    onRecentChange={setRecent}
    dock="bottom"
  />
  <Button variant="outline">Export</Button>
</div>`,
  props: [{
    of: "SearchField",
    items: [
      { name: "label", type: "string", description: { en: "What it searches: “Search orders”. Its name for screen readers, and for the icon it shrinks to.", zh: "搜的是什么：「搜订单」。读屏念的名字，收成图标时也是它的名字。" } },
      { name: "placeholder", type: "string", description: { en: "What it can find: “Order number, customer or city”.", zh: "能搜到什么：「订单号、客户或城市」。" } },
      { name: "value", type: "string", description: { en: "The text, when you keep it yourself.", zh: "框里的字，自己管理时传。" } },
      { name: "defaultValue", type: "string", default: '""', description: { en: "The text at the start.", zh: "一开始的字。" } },
      { name: "onValueChange", type: "(text: string) => void", description: { en: "With every letter, but not in the middle of composing a word.", zh: "每打一个字就调用，输入法还在组字时不调用。" } },
      { name: "onSearch", type: "({ text, tokens, scope }, signal) => unknown", description: { en: "After a short pause, and at once with Enter or another condition. Return a promise, and the field shows the work, and what went wrong with a way to try again. A number is how many were found. The `signal` of an older search is aborted: check it before you show the result.", zh: "停一下就调用，按回车或换了条件时立刻调用。返回 promise 时，框里显示处理中；失败写原因，可以重试。返回数字就是找到几条。旧的搜索会通过 `signal` 取消，显示结果前先看一眼它。" } },
      { name: "scopes", type: "{ value, label, count? }[]", default: "[]", description: { en: "Parts to search in, the widest first: that one is chosen at the start. They stand in a line below the field while somebody is in it.", zh: "可以选的范围，最大的放第一个，默认就是它。人在框里时，它们排在框下面一条。" } },
      { name: "scope", type: "string", description: { en: "The chosen part, when you keep it yourself.", zh: "选中的范围，自己管理时传。" } },
      { name: "onScopeChange", type: "(scope: string) => void", description: { en: "Another part was chosen.", zh: "换了范围时调用。" } },
      { name: "tokens", type: "{ id, label, field? }[]", description: { en: "The conditions in the field, when you keep them yourself.", zh: "框里的词块，自己管理时传。" } },
      { name: "onTokensChange", type: "(tokens: SearchToken[]) => void", description: { en: "One was added or taken out.", zh: "加了或去掉了词块时调用。" } },
      { name: "suggest", type: "(text, signal) => SearchToken[] | Promise<SearchToken[]>", description: { en: "Conditions that fit what has been typed. Whoever picks one gets it as a block in the field. Asked with every letter.", zh: "按打的字给出能变成条件的建议，选中后在框里变成一块。每打一个字都会问。" } },
      { name: "recent", type: "string[]", default: "[]", description: { en: "What was searched for lately, the latest first. Shown while the field is empty.", zh: "最近搜过的，新的在前。框空着时列出来。" } },
      { name: "onRecentChange", type: "(recent: string[]) => void", description: { en: "The new list, up to eight, after Enter, or after one or all were taken out. Keep it where you like.", zh: "按回车搜过、删掉一条或清空之后，给出新的一串，最多八条。存在哪由你定。" } },
      { name: "collapse", type: '"auto" | false', default: '"auto"', description: { en: "`auto`: without room for a field, only its icon stands there. It needs a row that is a flex box, in which the others do not shrink. The last one in its row opens towards the start.", zh: "`auto`：地方不够时只剩图标。外面要是 flex 的一行，旁边的东西不会缩。排在一行最后时，往开头那边长开。" } },
      { name: "dock", type: '"bottom" | "none"', default: '"none"', description: { en: "`bottom`: on a phone it stands on top of the keyboard while somebody types, and the results stay in sight above.", zh: "`bottom`：在手机上打字时停在键盘上方，结果留在上面看得见。" } },
      { name: "shortcut", type: "string | null", default: '"/"', description: { en: "This key leads here from anywhere on the page, unless somebody is typing. `null` for none, for example for a second field on the same page.", zh: "在页面任何地方按这个键就到这里，正在别处打字时不抢。传 `null` 关掉，比如同一页的第二个搜索框。" } },
      { name: "labels", type: "{ clear, scopes, recent, forgetAll, offers, remove, token, held, found, failed, retry }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "/", does: { en: "From anywhere on the page into the field.", zh: "从页面任何地方到搜索框。" } },
    { keys: "↑ ↓", does: { en: "Through the suggestions, or through what was searched for lately. The focus stays in the field.", zh: "在建议或最近搜过的里走，焦点一直在框里。" } },
    { keys: "Enter", does: { en: "Takes the marked one. Otherwise searches at once and closes the list.", zh: "选中标出的那条；没有标出时立刻搜，并收起列表。" } },
    { keys: "Backspace", does: { en: "At the start of the text: marks the block before it, and takes it out the second time.", zh: "光标在最前面时，先选中前一个词块，再按一次去掉。" } },
    { keys: "Delete", does: { en: "Takes the marked one out of what was searched for lately.", zh: "从最近搜过的里删掉标出的那条。" } },
    { keys: "Tab, ← →", does: { en: "To the parts below the field, and from one to the next.", zh: "到框下面的范围，在它们之间换。" } },
    { keys: "Escape", does: { en: "Clears first, then goes back to the widest part, then closes.", zh: "先清空，再回到最大的范围，最后收起。" } },
  ],
  reducedMotion: { en: "The field is at once as wide as it will be, and stands at once on top of the keyboard.", zh: "搜索框直接到位，不长开也不滑动。" },
  knobs: [
    { prop: "width", kind: "range", min: 300, max: 760, step: 20, unit: "px", default: 640, label: { en: "Room", zh: "可用宽度" } },
    { prop: "parts", kind: "toggle", default: true, label: { en: "Parts to search in", zh: "范围" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
