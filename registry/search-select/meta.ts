import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "search-select",
  title: { en: "Search select", zh: "带搜索的选择" },
  summary: {
    en: "Pick one item by typing, from a list you pass or from your server. Searching, nothing found and failed each get their own row, and the chosen name stays put while results change.",
    zh: "输入关键词挑一个，数据可以直接给，也可以问服务器要。正在查、没找到、查失败各占一行，搜索结果怎么变，已选的名字都不会丢。",
  },
  group: "finish",
  requires: ["combobox", "input-group"],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "Choosing a person, project or customer out of more than you can scan.", zh: "选人、选项目、选客户，多到一眼扫不完的时候。" },
    { en: "The list lives on a server and is searched there.", zh: "列表在服务器上，要到服务器上查。" },
  ],
  whenNotToUse: [
    { en: "Fewer than about seven fixed choices. Use `select` or `radio-group` from shadcn/ui.", zh: "固定的几个选项（七个以内），用 shadcn/ui 的 `select` 或 `radio-group`。" },
    { en: "Choosing several. Use the multiple `combobox` from shadcn/ui.", zh: "要选多个，用 shadcn/ui 的多选 `combobox`。" },
    { en: "Free text that only gets suggestions. Use `combobox` or a plain input.", zh: "可以随便填、只是给点提示的输入，用 `combobox` 或普通输入框。" },
  ],
  usage: `import { SearchSelect } from "@/components/holdfast-ui/search-select"

<SearchSelect
  aria-label="Owner"
  value={ownerId}
  selectedOption={owner && { value: owner.id, label: owner.name }}
  onValueChange={setOwnerId}
  onSearch={(query, signal) => api.searchPeople(query, { signal })}
/>`,
  props: [{
    of: "SearchSelect",
    items: [
      { name: "value", type: "string | null", description: { en: "The `value` of the chosen option.", zh: "所选项的 `value`。" } },
      { name: "onValueChange", type: "(value, option) => void", description: { en: "Called when something is chosen or cleared.", zh: "选中或清除时调用。" } },
      { name: "selectedOption", type: "SearchSelectOption | null", description: { en: "The option behind a saved `value`. Without it a server search shows the raw value until the option turns up.", zh: "已存的 `value` 对应的选项。服务器搜索时不传它，在查到之前框里只能显示原始值。" } },
      { name: "options", type: "SearchSelectOption[]", description: { en: "Everything there is to choose from, filtered in the browser. Not together with `onSearch`.", zh: "全部选项，在浏览器里过滤。和 `onSearch` 二选一。" } },
      { name: "onSearch", type: "(query, signal) => Promise<SearchSelectOption[]>", description: { en: "Asks your server after a 250 ms pause. Throw to show the retry row.", zh: "停止输入 250 毫秒后向服务器查。抛错就显示重试那一行。" } },
      { name: "labels", type: "object", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "id", type: "string", description: { en: "Goes on the input, for a `<label>`.", zh: "放在输入框上，给 `<label>` 用。" } },
      { name: "name", type: "string", description: { en: "Submits the value with the surrounding form.", zh: "随表单一起提交所选的值。" } },
      { name: "placeholder", type: "string", description: { en: "Shown while the box is empty.", zh: "框里没内容时显示。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Blocks the control.", zh: "不可用。" } },
      { name: "required", type: "boolean", default: "false", description: { en: "The form cannot be submitted without a choice.", zh: "不选就不能提交表单。" } },
      { name: "aria-label", type: "string", description: { en: "The name, when there is no visible label.", zh: "没有可见标签时的名称。" } },
      { name: "aria-labelledby", type: "string", description: { en: "Id of the element that names it.", zh: "给它命名的元素 id。" } },
      { name: "aria-describedby", type: "string", description: { en: "Id of a hint or an error message.", zh: "说明或报错文字的 id。" } },
      { name: "aria-invalid", type: "boolean", description: { en: "Marks it as wrong.", zh: "标记填得不对。" } },
      { name: "className", type: "string", description: { en: "Goes on the outer box, for width.", zh: "加在最外层，用来定宽度。" } },
    ],
  }],
  keyboard: [
    { keys: "↓ / ↑", does: { en: "Opens the list and moves through it, including the searching, empty and retry rows.", zh: "展开列表并上下移动，「正在查找」「没有找到」「再试一次」这几行也能走到。" } },
    { keys: "Enter", does: { en: "Chooses the row. On the failed row it searches again.", zh: "选中。停在失败那一行时是重新查。" } },
    { keys: "Escape", does: { en: "Closes the list. Pressed again, it clears the choice.", zh: "收起列表。再按一次清除所选。" } },
  ],
  reducedMotion: { en: "The list appears without moving and the spinner stands still.", zh: "列表直接出现，不做位移；转圈图标停住。" },
  knobs: [
    { prop: "source", kind: "choice", options: ["server", "local"], default: "server", label: { en: "Data", zh: "数据从哪来" } },
    { prop: "outcome", kind: "choice", options: ["success", "failure", "empty"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "delay", kind: "range", min: 0, max: 3000, step: 100, unit: "ms", default: 600, label: { en: "Server takes", zh: "服务器耗时" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [{ name: "Base UI Combobox", url: "https://base-ui.com/react/components/combobox", note: { en: "Keyboard, popup and selection behaviour.", zh: "键盘、弹出层和选中行为。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "The highlight slides between the names, and what you typed is marked in them.", zh: "高亮在名字之间滑动，你打的字在名字里标出来。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
