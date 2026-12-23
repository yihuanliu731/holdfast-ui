import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-settings",
  title: { en: "Settings page", zh: "设置页" },
  summary: {
    en: "Settings in groups, each saved on its own, with a danger zone that asks first and a question before unsaved changes are lost.",
    zh: "分组的设置页，每组自己保存；危险操作先确认，有没保存的改动时离开前先问。",
  },
  group: "page",
  requires: ["button", "card"],
  uses: ["async-button", "confirm", "page-shell"],
  npm: ["cn", "lucide-react"],
  whenToUse: [{ en: "Many small choices that have little to do with each other.", zh: "很多互不相干的小设置。" }],
  whenNotToUse: [
    { en: "Creating or editing one thing: use `page-form`.", zh: "新建或编辑一样东西：用 `page-form`。" },
    { en: "A single switch that applies at once: put it where it is used.", zh: "一个立即生效的开关：放在用到它的地方。" },
  ],
  usage: `import { PageSettings, SettingsGroup, DangerZone, DangerAction } from "@/components/holdfast-ui/page-settings"
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Checkbox } from "@/components/ui/checkbox"

const [saved, setSaved] = useState(true)
const [digest, setDigest] = useState(saved)

<PageSettings title="Settings">
  <SettingsGroup title="Email" dirty={digest !== saved} onSave={async () => { await api.save({ digest }); setSaved(digest) }}>
    <FormRow label="Weekly digest" labelPosition="apart">{(control) => <Checkbox {...control} checked={digest} onCheckedChange={setDigest} />}</FormRow>
  </SettingsGroup>
  <DangerZone>
    <DangerAction title="Delete workspace" actionLabel="Delete workspace" ask={{ title: "Delete the workspace?", consequences: ["12 projects", "Access for 4 teammates"] }} run={api.remove} />
  </DangerZone>
</PageSettings>`,
  props: [
    {
      of: "PageSettings",
      items: [
        { name: "title", type: "ReactNode", description: { en: "Page title.", zh: "页面标题。" } },
        { name: "description", type: "ReactNode", description: { en: "One line under it.", zh: "标题下面一句话。" } },
        { name: "children", type: "ReactNode", description: { en: "Groups, then the danger zone.", zh: "各组设置，最后是危险区。" } },
        { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层。" } },
      ],
    },
    {
      of: "SettingsGroup",
      items: [
        { name: "title", type: "ReactNode", description: { en: "Group title.", zh: "组名。" } },
        { name: "description", type: "ReactNode", description: { en: "One line under it.", zh: "组名下面一句话。" } },
        { name: "dirty", type: "boolean", description: { en: "There are unsaved changes in this group. The browser’s back button does not ask before leaving, guard that in your router.", zh: "这一组有没保存的改动。浏览器的后退键不会先问，要在你的路由里拦。" } },
        { name: "onSave", type: "() => unknown", description: { en: "Saves this group. Throw on failure.", zh: "保存这一组，失败就抛错。" } },
        { name: "onReset", type: "() => void", description: { en: "Shows “Undo changes”.", zh: "传了就有「撤销改动」。" } },
        { name: "children", type: "ReactNode", description: { en: "The settings.", zh: "设置项。" } },
        { name: "labels", type: "{ save, pending, success, error, discard, unsaved, failed }", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
        { name: "className", type: "string", description: { en: "Added to the form.", zh: "加在表单上。" } },
      ],
    },
    {
      of: "DangerZone",
      items: [
        { name: "children", type: "ReactNode", description: { en: "The dangerous actions.", zh: "危险操作。" } },
        { name: "labels", type: "{ danger }", description: { en: "Replace the heading.", zh: "换掉标题。" } },
        { name: "className", type: "string", description: { en: "Added to the card.", zh: "加在卡片上。" } },
      ],
    },
    {
      of: "DangerAction",
      items: [
        { name: "title", type: "ReactNode", description: { en: "What it is.", zh: "这是什么操作。" } },
        { name: "description", type: "ReactNode", description: { en: "What it does.", zh: "会发生什么。" } },
        { name: "actionLabel", type: "string", description: { en: "The words on the button.", zh: "按钮上的字。" } },
        { name: "ask", type: "{ title, description?, consequences?, confirmText? }", description: { en: "The confirmation.", zh: "确认框里写什么。" } },
        { name: "run", type: "() => unknown", description: { en: "Does it. Throw on failure.", zh: "执行，失败就抛错。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Space", does: { en: "Ticks or clears a box.", zh: "勾上或去掉一个框。" } },
    { keys: "Escape", does: { en: "Closes a confirmation; focus returns to the button.", zh: "关掉确认框，焦点回到按钮。" } },
  ],
  reducedMotion: { en: "The spinner stands still.", zh: "转圈图标停住不转。" },
  knobs: [{ prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Saving", zh: "保存结果" } }],
  credits: [],
  changelog: [{ version: "0.2.0", date: "2026-12-23", note: { en: "New look: no grey foot, and settings with the control at the far end.", zh: "新外观：去掉灰色的底栏，控件靠最右。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
