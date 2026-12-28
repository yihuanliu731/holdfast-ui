import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-shell",
  title: { en: "Page shell", zh: "应用外框" },
  summary: {
    en: "The one frame around every page: a sidebar with workspaces, search, pinned things and usage that folds up to icons and becomes a drawer on phones, a top bar with the way up, and a width for every kind of page.",
    zh: "全站每一页外面的那一个框：侧栏有切换工作区、搜索、常用和用量，能收成一列图标，手机上是抽屉；顶栏写着你在哪；每种页面有自己的宽度。",
  },
  group: "page",
  requires: ["breadcrumb", "button", "dropdown-menu", "kbd", "sidebar"],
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

<PageShell
  brand="Kelp"
  nav={[
    { items: [{ label: "Projects", href: "/projects", badge: 23 }] },
    { label: "Pinned", items: [{ label: "Harbour site", href: "/projects/harbour", state: { tone: "success", label: "Live" } }] },
  ]}
  current={pathname}
  collapse="icons"
  width="list"
>
  <PageHeader title="Projects" />
</PageShell>`,
  props: [
    {
      of: "PageShell",
      items: [
        { name: "brand", type: "ReactNode", description: { en: "The name or logo at the top of the sidebar, or a `ShellWorkspace`.", zh: "侧栏顶上的名字或标志，或者一个 `ShellWorkspace`。" } },
        { name: "search", type: "ReactNode", description: { en: "Below the brand: a `ShellSearch`, for example as the `trigger` of `command-menu`.", zh: "名字下面：放 `ShellSearch`，可以直接当 `command-menu` 的 `trigger`。" } },
        { name: "nav", type: "{ label?, items: { label, href, icon?, badge?, waiting?, state? }[] }[]", description: { en: "The navigation, in groups. `waiting` lifts a badge that counts what waits for the person; `state` marks how a pinned thing is doing.", zh: "导航项，按组给。`waiting` 让「等你处理」的数字显眼一点；`state` 标出钉住的东西现在怎么样。" } },
        { name: "current", type: "string", description: { en: "The current path. An item is also current for the pages under it.", zh: "当前路径。子页面也算在这一项上。" } },
        { name: "renderLink", type: "(item) => ReactElement", description: { en: "For your router’s link.", zh: "接路由库的链接组件。" } },
        { name: "usage", type: "ReactNode", description: { en: "Above the footer: a `ShellUsage`, or how long the trial runs.", zh: "底部上面：放 `ShellUsage`，或试用还剩几天。" } },
        { name: "footer", type: "ReactNode", description: { en: "Bottom of the sidebar, for example a `ShellAccount`.", zh: "侧栏底部，比如 `ShellAccount`。" } },
        { name: "collapse", type: '"hide" | "icons"', default: '"hide"', description: { en: "What is left of the sidebar when it is closed.", zh: "侧栏收起后，是整个不见，还是留一列图标。" } },
        { name: "trail", type: "{ label, href? }[]", description: { en: "Where the page belongs, from the top down. Drawn as a breadcrumb.", zh: "这一页在哪，从上往下写。画成面包屑。" } },
        { name: "location", type: "ReactNode", description: { en: "Left of the top bar, when a `trail` is not enough.", zh: "顶栏左边，`trail` 不够用时自己放。" } },
        { name: "actions", type: "ReactNode", description: { en: "Right of the top bar.", zh: "顶栏右边。" } },
        { name: "width", type: '"form" | "detail" | "list" | "narrow" | "wide" | "full" | "bleed"', default: '"detail"', description: { en: "672, 896 or 1152 px of content, by what the page is for. `narrow` is 768, `wide` 1280, `full` all there is, and `bleed` leaves out the padding as well.", zh: "按用途给：672、896、1152 像素。`narrow` 是 768，`wide` 是 1280，`full` 占满，`bleed` 连页边距也不留。" } },
        { name: "labels", type: "{ skip, navigation, menu, … }", description: { en: "Replace any of the built-in texts. A few names that only screen readers hear, such as “Toggle Sidebar”, are in shadcn/ui's own `sidebar.tsx` and in English: change them there.", zh: "换掉自带的文字。有几处只有读屏软件会念的名字（比如 “Toggle Sidebar”）写在 shadcn/ui 自己的 `sidebar.tsx` 里，是英文，要改就改那个文件。" } },
        { name: "className", type: "string", description: { en: "Added to the outermost element.", zh: "加在最外层。" } },
      ],
    },
    {
      of: "ShellWorkspace",
      items: [
        { name: "workspaces", type: "{ id, name, detail?, mark? }[]", description: { en: "All of them. `mark` is 28 px.", zh: "全部工作区，`mark` 是 28 像素的标志。" } },
        { name: "value", type: "string", description: { en: "The one that is open.", zh: "现在打开的那个。" } },
        { name: "onValueChange", type: "(id) => void", description: { en: "Another one was picked.", zh: "换了一个。" } },
        { name: "children", type: "ReactNode", description: { en: "More menu items below.", zh: "下面再加的菜单项。" } },
        { name: "labels", type: "{ workspaces }", description: { en: "Replace the heading.", zh: "换掉标题。" } },
      ],
    },
    {
      of: "ShellSearch",
      items: [
        { name: "label", type: "string", description: { en: "What can be found.", zh: "写清能搜什么。" } },
        { name: "shortcut", type: "string", description: { en: "Shown at the end, `⌘K`.", zh: "写在末尾的快捷键，`⌘K`。" } },
      ],
    },
    {
      of: "ShellUsage",
      items: [
        { name: "label", type: "string", description: { en: "What is used up.", zh: "用的是什么。" } },
        { name: "value", type: "number", description: { en: "How much is used.", zh: "用了多少。" } },
        { name: "limit", type: "number", description: { en: "How much there is.", zh: "一共多少。" } },
        { name: "unit", type: "string", description: { en: "Behind the numbers, for example ` GB`.", zh: "数字后面的单位，比如 ` GB`。" } },
        { name: "note", type: "ReactNode", description: { en: "When it starts again, or what is left of the trial.", zh: "什么时候重新计，或试用还剩几天。" } },
        { name: "action", type: "ReactNode", description: { en: "A small button beside it.", zh: "旁边的小按钮。" } },
        { name: "warnAt", type: "number", default: "0.85", description: { en: "From which share on little is left.", zh: "用到几成算快用完。" } },
      ],
    },
    {
      of: "ShellAccount",
      items: [
        { name: "name", type: "string", description: { en: "Who is signed in.", zh: "谁登录着。" } },
        { name: "detail", type: "string", description: { en: "One quiet line, for example the address.", zh: "一行小字，比如邮箱。" } },
        { name: "avatar", type: "ReactNode", description: { en: "28 px, round.", zh: "28 像素的圆头像。" } },
        { name: "children", type: "ReactNode", description: { en: "The menu items.", zh: "菜单项。" } },
      ],
    },
    {
      of: "SectionNav",
      items: [
        { name: "label", type: "string", description: { en: "Names the list for screen readers.", zh: "读屏念的名字。" } },
        { name: "items", type: "{ id, label, note?, tone? }[]", description: { en: "The sections of the page, by their `id`. The one being read is marked.", zh: "页面上的各节，用 `id` 对应。正在看的那节会标出来。" } },
        { name: "className", type: "string", description: { en: "Added to the list, for example to make it stick.", zh: "加在列表上，比如让它停在原处。" } },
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
  knobs: [{ prop: "width", kind: "choice", options: ["form", "detail", "list", "wide", "full"], default: "wide", label: { en: "Content width", zh: "内容宽度" } }],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "Workspaces, search, pinned things, usage and an account menu for the sidebar, which can fold up to icons; a breadcrumb; four more widths. Everything from before works as it did.", zh: "侧栏可以放工作区切换、搜索、常用、用量和账户菜单，也能收成一列图标；顶栏有面包屑；多了四种宽度。旧写法不变。" } }, { version: "0.2.0", date: "2026-12-23", note: { en: "New look: more room under the title, a line above the account.", zh: "新外观：标题下更宽松，账号上方加了细线。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
