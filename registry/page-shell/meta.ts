import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-shell",
  title: { en: "Page shell", zh: "应用外框" },
  summary: {
    en: "The one frame around every page: a sidebar that becomes a drawer on phones, a top bar, a skip link and three content widths.",
    zh: "全站每一页外面的那一个框：侧栏（手机上是抽屉）、顶栏、跳到正文，和三种内容宽度。",
  },
  group: "page",
  requires: ["button", "sidebar"],
  uses: ["confirm"],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Once per site, around every signed-in page. The other layouts sit inside it.", zh: "整站只用一个，套在登录后的每一页外面。其他版式放在它里面。" },
  ],
  whenNotToUse: [
    { en: "The project already has a frame. Keep that one and put the layouts inside it.", zh: "项目里已经有外框。留着原来的，把版式放进去。" },
    { en: "A sign-in page or a landing page: they have no navigation.", zh: "登录页、落地页：它们没有导航。" },
  ],
  usage: `import { PageShell, PageHeader } from "@/components/holdfast-ui/page-shell"

<PageShell brand="Kelp" nav={[{ items: [{ label: "Projects", href: "/projects" }] }]} current={pathname} width="list">
  <PageHeader title="Projects" />
</PageShell>`,
  props: [
    {
      of: "PageShell",
      items: [
        { name: "brand", type: "ReactNode", description: { en: "The name or logo at the top of the sidebar.", zh: "侧栏顶上的名字或标志。" } },
        { name: "nav", type: "{ label?, items: { label, href, icon?, badge? }[] }[]", description: { en: "The navigation, in groups.", zh: "导航项，按组给。" } },
        { name: "current", type: "string", description: { en: "The current path. An item is also current for the pages under it.", zh: "当前路径。子页面也算在这一项上。" } },
        { name: "renderLink", type: "(item) => ReactElement", description: { en: "For your router’s link.", zh: "接路由库的链接组件。" } },
        { name: "footer", type: "ReactNode", description: { en: "Bottom of the sidebar.", zh: "侧栏底部。" } },
        { name: "location", type: "ReactNode", description: { en: "Left of the top bar, for example a breadcrumb.", zh: "顶栏左边，比如面包屑。" } },
        { name: "actions", type: "ReactNode", description: { en: "Right of the top bar.", zh: "顶栏右边。" } },
        { name: "width", type: '"form" | "detail" | "list"', default: '"detail"', description: { en: "640, 960 or 1200 px of content.", zh: "内容宽 640、960 或 1200 像素。" } },
        { name: "labels", type: "{ skip, navigation, menu, … }", description: { en: "Replace any of the built-in texts. A few names that only screen readers hear, such as “Toggle Sidebar”, are in shadcn/ui's own `sidebar.tsx` and in English: change them there.", zh: "换掉自带的文字。有几处只有读屏软件会念的名字（比如 “Toggle Sidebar”）写在 shadcn/ui 自己的 `sidebar.tsx` 里，是英文，要改就改那个文件。" } },
        { name: "className", type: "string", description: { en: "Added to the outermost element.", zh: "加在最外层。" } },
      ],
    },
    {
      of: "PageHeader",
      items: [
        { name: "title", type: "ReactNode", description: { en: "The page’s only `h1`.", zh: "这一页唯一的大标题。" } },
        { name: "description", type: "ReactNode", description: { en: "One line under it.", zh: "标题下面一句话。" } },
        { name: "actions", type: "ReactNode", description: { en: "The page’s buttons.", zh: "这一页的按钮。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", does: { en: "The first stop is “Skip to content”.", zh: "第一下停在「跳到正文」。" } },
    { keys: "Ctrl / ⌘ + B", does: { en: "Opens or closes the sidebar.", zh: "打开或收起侧栏。" } },
    { keys: "Escape", does: { en: "Closes the drawer on phones; focus returns to the menu button.", zh: "手机上关掉抽屉，焦点回到菜单按钮。" } },
  ],
  reducedMotion: { en: "The sidebar opens and closes without sliding on wide screens. The phone drawer keeps the slide of the shadcn/ui sheet.", zh: "电脑上侧栏直接开合，不滑动。手机抽屉沿用 shadcn/ui Sheet 自带的动画。" },
  knobs: [{ prop: "width", kind: "choice", options: ["form", "detail", "list"], default: "detail", label: { en: "Content width", zh: "内容宽度" } }],
  credits: [],
  changelog: [{ version: "0.2.0", date: "2026-12-23", note: { en: "New look: more room under the title, a line above the account.", zh: "新外观：标题下更宽松，账号上方加了细线。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
