const e=`import * as React from "react"
import { BellOffIcon, CalendarPlusIcon, FileTextIcon, FolderIcon, FolderInputIcon, LanguagesIcon, LogOutIcon, MoonIcon, PlusIcon, RefreshCwIcon, SearchIcon, SettingsIcon, TrashIcon, UserPlusIcon, UserRoundIcon } from "lucide-react"

import { Button } from "@/registry/base-nova/ui/button"
import { Input } from "@/registry/base-nova/ui/input"
import { Kbd } from "@/registry/base-nova/ui/kbd"
import { CommandMenu, CommandPanel, type Command } from "@/registry/base-nova/components/holdfast-ui/command-menu"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function useCommands(log: (id: string) => void = () => {}, wait = 900): Command[] {
  const t = useT()
  const create = t("Create", "新建"), project = t("Project", "项目"), app = t("Settings", "设置")
  const projects = [["harbour", "Harbour site", "港湾官网", "12"], ["lighthouse", "Lighthouse app", "灯塔应用", "4"], ["tide", "Tide tables", "潮汐表", "31"], ["ferry", "Ferry booking", "渡轮订票", "8"], ["reef", "Reef shop", "礁石商店", "2"]] as const
  const tries = React.useRef(0)
  return [
    { id: "new-doc", label: t("New document", "新建文档"), icon: <FileTextIcon />, group: create, shortcut: "mod+n", keywords: ["xinjian", "wendang", "page"], onSelect: () => log("new-doc") },
    { id: "new-event", label: t("New event", "新建日程"), icon: <CalendarPlusIcon />, group: create, keywords: ["xinjian", "richeng", "calendar"], onSelect: () => log("new-event") },
    { id: "invite", label: t("Invite a teammate", "邀请成员"), icon: <UserPlusIcon />, group: create, keywords: ["yaoqing", "member"], onSelect: () => log("invite") },
    { id: "switch", label: t("Switch project…", "切换项目…"), icon: <FolderIcon />, group: project, shortcut: "mod+p", keywords: ["qiehuan", "xiangmu"], page: {
      title: t("Switch project", "切换项目"), placeholder: t("Which project?", "找哪个项目？"),
      commands: projects.map(([id, en, zh, n]) => ({ id, label: t(en, zh), icon: <FolderIcon />, detail: t(\`\${n} open\`, \`\${n} 项待办\`), keywords: [en], onSelect: async () => { await pause(wait); log(id) } })),
    } },
    { id: "move", label: t("Move to another project", "移到别的项目"), icon: <FolderInputIcon />, group: project, keywords: ["yidong", "xiangmu"], onSelect: () => log("move") },
    { id: "sync", label: t("Sync now", "立即同步"), icon: <RefreshCwIcon />, group: project, detail: t("Fails the first time", "第一次会失败"), keywords: ["tongbu"], onSelect: async () => { await pause(wait); if (tries.current++ === 0) throw new Error(t("The server did not answer", "服务器没有回应")); log("sync") } },
    { id: "delete", label: t("Delete project", "删除项目"), icon: <TrashIcon />, group: project, disabled: true, detail: t("Owners only", "仅所有者可用"), keywords: ["shanchu"] },
    { id: "theme", label: t("Turn dark mode on", "打开深色模式"), icon: <MoonIcon />, group: app, shortcut: "mod+shift+l", keywords: ["shense", "theme"], onSelect: () => log("theme") },
    { id: "mute", label: t("Mute notifications", "静音通知"), icon: <BellOffIcon />, group: app, keywords: ["jingyin"], onSelect: () => log("mute") },
    { id: "language", label: t("Change language", "切换语言"), icon: <LanguagesIcon />, group: app, keywords: ["qiehuan", "yuyan"], onSelect: () => log("language") },
    { id: "settings", label: t("Open settings", "打开设置"), icon: <SettingsIcon />, group: app, shortcut: "mod+,", keywords: ["shezhi"], onSelect: () => log("settings") },
    { id: "logout", label: t("Log out", "退出登录"), icon: <LogOutIcon />, group: app, keywords: ["tuichu"], onSelect: () => log("logout") },
  ]
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ people = true, recent = true }: { people?: boolean; recent?: boolean }) {
  const t = useT(), commands = useCommands()
  const [used, setUsed] = React.useState(["switch", "theme"])
  const names = [["Ada Park", "林夏"], ["Alan Brooks", "林知远"], ["Dana Okafor", "顾青林"], ["Bruno Costa", "周远"]]
  const props = {
    commands,
    recent: recent ? used : [],
    onRecentChange: setUsed,
    fallback: (query: string): Command[] => [{ id: "create", label: t(\`Create a document called “\${query}”\`, \`新建文档「\${query}」\`), icon: <PlusIcon /> }],
    ...(people && {
      onSearch: async (query: string, signal: AbortSignal): Promise<Command[]> => {
        await pause(700)
        signal.throwIfAborted()
        return names.filter((name) => name.some((n) => n.toLowerCase().includes(query.toLowerCase()))).map(([en, zh]) => ({ id: en!, label: t(en!, zh!), icon: <UserRoundIcon />, detail: t("Person", "成员") }))
      },
    }),
  }
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-5">
      <CommandMenu {...props} trigger={
        <Button variant="outline" size="lg" className="w-56 justify-start font-normal text-muted-foreground"><SearchIcon aria-hidden /><span className="flex-1 text-left">{t("Search commands", "搜索命令")}</span><Kbd>⌘K</Kbd></Button>
      } />
      <CommandPanel {...props} className="max-w-xl" />
    </div>
  )
}

function Worst() {
  const t = useT()
  const commands: Command[] = Array.from({ length: 200 }, (_, i) => ({ id: \`c\${i}\`, label: t(\`Command number \${i + 1}\`, \`第 \${i + 1} 个命令\`), group: t(\`Group \${Math.floor(i / 25) + 1}\`, \`第 \${Math.floor(i / 25) + 1} 组\`) }))
  commands.unshift(
    { id: "long", label: t("The longest command that anybody has ever put into a menu, with every condition written into its name", "有人往菜单里放过的最长的一条命令，把所有条件都写进了名字里，而且一句话怎么也说不完"), shortcut: "mod+shift+alt+enter", detail: t("and a remark that is just as long", "还有一句同样长的说明") },
    { id: "word", label: "Donaudampfschifffahrtsgesellschaftskapitaensmuetze", icon: <FolderIcon />, page: { title: "Donaudampfschifffahrtsgesellschaft", commands: [] } })
  return <CommandPanel commands={commands} className="max-w-xl" />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <CommandPanel commands={[]} className="max-w-xl" />,
  menu: () => {
    const [log, setLog] = React.useState<string[]>([])
    const commands = useCommands((id) => setLog((l) => [...l, id]), 500)
    return (
      <div className="flex flex-col items-start gap-3">
        <CommandMenu commands={commands} trigger={<Button variant="outline">Commands</Button>} onSearch={async (query, signal) => {
          await pause(query === "slow" ? 1500 : 400)
          signal.throwIfAborted()
          if (query === "offline") throw new Error("offline")
          return [{ id: "ada", label: "Ada Park", onSelect: () => setLog((l) => [...l, \`ada:\${query}\`]) }]
        }} />
        <output data-testid="log">{log.join(",")}</output>
      </div>
    )
  },
  /** Something that can be awaited without being a promise: as with a query builder, nothing happens until somebody does. */
  query: () => {
    const [log, setLog] = React.useState<string[]>([])
    const say = (line: string) => setLog((l) => [...l, line])
    const query = (work: () => void) => ({ then: (done: () => void, failed: (error: unknown) => void) => { say("asked"); setTimeout(() => { try { work(); done() } catch (error) { failed(error) } }, 400) } })
    return (
      <div className="flex w-full max-w-xl flex-col gap-3">
        <CommandPanel onDone={() => say("done")} commands={[
          { id: "archive", label: "Archive old orders", onSelect: () => query(() => say("archived")) },
          { id: "lock", label: "Lock the ledger", onSelect: () => query(() => { throw new Error("The ledger is in use") }) },
          { id: "broken", label: "Print the ledger", onSelect: () => { throw new Error("No printer found") } },
        ]} />
        <output data-testid="log">{log.join(",")}</output>
      </div>
    )
  },
  /** Two menus with the same key, and a field that needs that key for itself. */
  two: () => {
    const [linked, setLinked] = React.useState(0)
    return (
      <div className="flex flex-col items-start gap-3">
        <CommandMenu commands={[{ id: "a", label: "Go to orders" }]} placeholder="Search the shop" trigger={<Button variant="outline">Shop</Button>} />
        <CommandMenu commands={[{ id: "b", label: "Bold" }]} placeholder="Search the page" trigger={<Button variant="outline">Page</Button>} />
        <Input aria-label="Editor" onKeyDown={(event) => { if ((event.metaKey || event.ctrlKey) && event.key === "k") { event.preventDefault(); setLinked((n) => n + 1) } }} />
        <output data-testid="linked">{linked}</output>
      </div>
    )
  },
}
`;export{e as default};
