import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-form",
  title: { en: "Form page", zh: "表单页" },
  summary: {
    en: "A page for creating or editing one thing: a longer form has its parts listed on the left and a preview on the right that follows what is typed, with a list of what to fix, a Save button that stays in sight, and a question before unsaved changes are lost.",
    zh: "新建或编辑一样东西的页面：长表单左边有目录，右边的预览跟着输入变；提交时列出要改的地方，保存按钮一直在，有没保存的改动时离开前先问。",
  },
  group: "page",
  requires: ["button", "card"],
  uses: ["async-button", "confirm", "form-row", "page-shell"],
  npm: ["cn", "lucide-react"],
  whenToUse: [{ en: "One thing to fill in, saved with one button.", zh: "填一样东西，一个按钮保存。" }],
  whenNotToUse: [
    { en: "Unrelated settings saved separately: use `page-settings`.", zh: "互不相干、分开保存的设置：用 `page-settings`。" },
    { en: "Fewer than about eight fields next to a list: use `adaptive-dialog`.", zh: "对着列表填的几项：用 `adaptive-dialog`。" },
  ],
  usage: `import { PageForm } from "@/components/holdfast-ui/page-form"
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Input } from "@/components/ui/input"

const [saved, setSaved] = useState("")
const [name, setName] = useState(saved)

<PageForm
  title="New project"
  dirty={name !== saved}
  validate={() => (name ? [] : [{ id: "name", label: "Name", message: "Enter a name." }])}
  onSubmit={async () => { await api.create({ name }); setSaved(name) }}
>
  {(error) => (
    <FormRow id="name" label="Name" error={error("name")}>
      {(control) => <Input {...control} value={name} onChange={(e) => setName(e.target.value)} />}
    </FormRow>
  )}
</PageForm>`,
  props: [{
    of: "PageForm",
    items: [
      { name: "title", type: "ReactNode", description: { en: "Page title.", zh: "页面标题。" } },
      { name: "description", type: "ReactNode", description: { en: "One line under it.", zh: "标题下面一句话。" } },
      { name: "children", type: "(error: (id) => string | undefined) => ReactNode", description: { en: "Your form rows.", zh: "你的表单行。" } },
      { name: "validate", type: "() => FormSummaryError[]", description: { en: "What is wrong right now.", zh: "现在哪些地方不对。" } },
      { name: "onSubmit", type: "() => unknown", description: { en: "Save. Return errors to reject fields, throw on failure.", zh: "保存。返回错误表示字段被拒，抛错表示没保存上。" } },
      { name: "dirty", type: "boolean", description: { en: "There are unsaved changes. Links, reloading and closing the tab then ask first. The browser’s back button does not, guard that in your router.", zh: "有没保存的改动。这时点链接、刷新、关页面都会先问；浏览器的后退键不会，要在你的路由里拦。" } },
      { name: "sections", type: "{ id, label, fields? }[]", description: { en: "The parts of a longer form, listed on the left. `fields` are the ids of its rows, so the list can say where something has to be fixed.", zh: "长表单的各部分，列在左边。`fields` 写这部分有哪些行的 id，目录就能标出哪里要改。" } },
      { name: "aside", type: "ReactNode", description: { en: "Stays in sight beside the form: a preview, a summary, what it costs.", zh: "一直停在表单旁边：预览、摘要、花多少钱。" } },
      { name: "onCancel", type: "() => void", description: { en: "Shows Cancel.", zh: "传了就有取消按钮。" } },
      { name: "labels", type: "{ submit, pending, success, error, cancel, unsaved, … }", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层。" } },
    ],
  }, {
    of: "FormSection",
    items: [
      { name: "id", type: "string", description: { en: "The `id` it has in `sections`.", zh: "和 `sections` 里的 `id` 一样。" } },
      { name: "title", type: "ReactNode", description: { en: "Its heading.", zh: "这部分的标题。" } },
      { name: "description", type: "ReactNode", description: { en: "One line under it.", zh: "标题下面一句话。" } },
      { name: "children", type: "ReactNode", description: { en: "Form rows.", zh: "表单行。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter", does: { en: "In a one-line field, saves. Ignored while saving.", zh: "在单行输入框里就是保存，保存中按没反应。" } },
    { keys: "Escape", does: { en: "On the leave question, keeps editing.", zh: "离开的确认框里按它是接着改。" } },
  ],
  reducedMotion: { en: "The spinner stands still.", zh: "转圈图标停住不转。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 500, label: { en: "Takes", zh: "耗时" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "Parts with a list beside them, a preview or summary that stays in sight, and buttons that do too. A short form looks as it did. Content on a sheet, buttons on the tray.", zh: "长表单可以分部分、左边有目录，右边可以放一直看得见的预览或摘要，按钮也一直在。短表单和以前一样。内容在白板上，按钮在托盘里。" } }, { version: "0.2.0", date: "2026-12-23", note: { en: "New look: no grey foot.", zh: "新外观：去掉灰色的底栏。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
