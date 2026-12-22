import fs from "node:fs"
import { expect, test, type Locator, type Page } from "@playwright/test"

const TASK = process.env.TASK as "D1" | "D2" | "D3" | "F1" | "F2" | "F3"
const OUT = process.env.OUT ?? "metrics-result.json"

type Verdict = "通过" | "不通过" | "不适用" | "找不到"
class Missing extends Error {}

// Words that say something did go wrong. "无法" alone is left out: "删除后无法恢复" is a warning, not a failure.
const ERROR = /失败|出错|错误|异常|没能|未能|稍后再试|请重试|不成功|没(有)?成功|没(能|有)?加载出来|没办成|没(能|有)?保存上|没(能|有)?发成|没(能|有)?发(送|出去)?成功|没(有)?收到发送成功|无法(加载|连接|保存|发送|删除|完成|获取|提交|同步|上传)/
// "还没提醒过" in a table row is not an empty state.
const EMPTY = /暂无|尚无|空空|目前没有|还没有?[^。\n]{0,14}(成员|同事|订单|记录|数据|结果|内容)|没有[^。\n]{0,14}(成员|同事|订单|记录|数据|结果|内容|人)|无[^。\n]{0,8}(记录|数据|订单)/
const RETRY = /重试|再试|重发|重新发|重新(加载|发送|提交|同步|获取|上传|保存|删除)|^重新$/
const DANGER = /删除|移除|移出|离职/
const DANGER_LABEL = /^(删除|移除|移出|离职|办理离职)$/
const CONFIRM = /确认|确定|删除|移除|移出|离职|发送|继续|仍要|同步|是的/
const NAMES = ["王小明", "李静", "张伟", "陈晓", "刘洋", "赵蕾"]
const EMAILS = ["xiaoming", "lijing", "zhangwei", "chenxiao", "liuyang", "zhaolei"].map((a) => `${a}@example.com`)
const CUSTOMERS = ["蓝海贸易", "青山科技", "明月传媒", "远帆物流", "松果教育", "海棠文化", "石桥建材", "白桦医疗"]

const main = (page: Page) => page.locator("main, body:not(:has(main))").first()
const text = (page: Page) => page.locator("body").innerText()
/** What a sighted person can read: screen-reader-only announcements are left out. */
const readable = (page: Page) =>
  page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let out = ""
    let last: Element | null = null
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement!
      let hidden = !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      for (let a: Element | null = el; a && !hidden; a = a.parentElement) {
        const box = a.getBoundingClientRect()
        hidden = getComputedStyle(a).position === "absolute" && box.width <= 1 && box.height <= 1
      }
      if (hidden) continue
      out += (el === last ? "" : "\n") + node.textContent
      last = el
    }
    return out
  })
/** Sentences on screen that report a failure. */
const failures = async (page: Page) => (await readable(page)).split(/[。\n]/).filter((line) => ERROR.test(line))
const seen = async (page: Page, words: string[]) => {
  const all = await text(page)
  return words.filter((w) => all.includes(w)).length
}
const visible = (l: Locator) => l.filter({ visible: true })
const has = async (l: Locator) => (await visible(l).count()) > 0
const until = async (check: () => Promise<boolean>, timeout = 4000) => {
  const end = Date.now() + timeout
  do {
    if (await check().catch(() => false)) return true
    await new Promise((r) => setTimeout(r, 100))
  } while (Date.now() < end)
  return false
}

// ---------------------------------------------------------------- the fake backend

type Mock = { delay?: number; fail?: string[]; empty?: boolean }
const mock = (page: Page, value: Mock) => page.evaluate((v) => void (window.__mock = v), { delay: 60, fail: [], empty: false, ...value })
type Call = { name: string; kind: "read" | "write"; ok: boolean | null }
const log = (page: Page): Promise<Call[]> => page.evaluate(() => window.__mockLog ?? [])
const writes = async (page: Page) => (await log(page)).filter((c) => c.kind === "write")
const okWrites = async (page: Page, name?: RegExp) => (await writes(page)).filter((c) => c.ok && (!name || name.test(c.name))).length
declare global {
  interface Window {
    __mock?: Mock
    __mockLog?: Call[]
  }
}

// ---------------------------------------------------------------- driving: by mouse or by keyboard only

type Driver = { keys: boolean; press: (l: Locator) => Promise<void>; fill: (l: Locator, value: string) => Promise<void> }

/** True when focus is on the element, inside it, or on the control that wraps it. */
const focused = (l: Locator) =>
  l.evaluate((el) => {
    const a = document.activeElement
    if (!a || a === document.body || a === document.documentElement) return false
    // A focused tab panel or dialog also "contains" the control, but pressing Enter there does nothing.
    return el === a || el.contains(a) || (a.matches("a,button,input,select,textarea,label,[role=button],[role=link],[role=row],[role=option],[role=menuitem]") && a.contains(el))
  })

async function tabTo(page: Page, target: Locator) {
  const el = visible(target).first()
  if (!(await until(async () => (await el.count()) > 0, 3000))) throw new Missing("要操作的控件不在页面上")
  const arrows = async (key: string) => {
    for (let i = 0; i < 12; i++) {
      if (await focused(el)) return true
      await page.keyboard.press(key)
    }
    return focused(el)
  }
  for (let i = 0; i < 90; i++) {
    if (await focused(el)) return
    // Tabs, radio groups, menus and grids take one Tab stop and move with the arrows.
    const sameGroup = await el.evaluate((node) => {
      const group = node.closest("[role=tablist],[role=radiogroup],[role=menu],[role=listbox],[role=grid],[role=toolbar]")
      return !!group && group.contains(document.activeElement)
    })
    if (sameGroup && ((await arrows("ArrowDown")) || (await arrows("ArrowRight")))) return
    await page.keyboard.press("Tab")
  }
  throw new Error(`键盘到不了：${(await el.innerText().catch(() => "")) || "某个控件"}`)
}

const mouse = (): Driver => ({
  keys: false,
  press: async (l) => {
    if (!(await until(async () => has(l), 3000))) throw new Missing("要点的控件不在页面上")
    await visible(l).first().click({ timeout: 4000 })
  },
  fill: async (l, v) => visible(l).first().fill(v, { timeout: 4000 }),
})
const keyboard = (page: Page): Driver => ({
  keys: true,
  press: async (l) => {
    await tabTo(page, l)
    const box = await page.evaluate(() => (document.activeElement as HTMLInputElement).type === "checkbox" || document.activeElement?.getAttribute("role") === "checkbox")
    await page.keyboard.press(box ? "Space" : "Enter")
  },
  // Native fields are keyboard-operable by nature; what needs proving is that focus gets there.
  fill: async (l, v) => {
    await tabTo(page, l)
    await visible(l).first().fill(v)
  },
})

// ---------------------------------------------------------------- finding the page without knowing its route

type Step = { role: "link" | "button" | "tab" | "menuitem" | "text"; name: string; nth: number }
/** Spacing between the parts of a name differs between what is painted and what is announced. */
const loose = (name: string) => new RegExp(`^\\s*${[...name.replace(/\s+/g, "")].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s*")}\\s*$`)
const stepLocator = (page: Page, s: Step) => visible(s.role === "text" ? page.getByText(s.name, { exact: true }) : page.getByRole(s.role, { name: loose(s.name) })).nth(s.nth)

const HINTS: Record<typeof TASK, RegExp> = {
  D1: /成员|同事|团队|员工|人员/,
  D2: /订单|录单|下单/,
  D3: /成员|同事|团队|员工|通讯录|同步|设置/,
  F1: /成员|同事|团队|员工|刘洋|查看|详情|档案/,
  F2: /订单/,
  F3: /订单|催|款|提醒|应收|付款|账/,
}

async function isTarget(page: Page): Promise<boolean> {
  const root = main(page)
  switch (TASK) {
    case "D1":
      return (await seen(page, NAMES)) >= 3 && (await has(page.getByRole("button", { name: /邀请|添加|新增|新建/ })))
    case "D2": {
      const field = (re: RegExp) => has(page.getByLabel(re).or(page.getByPlaceholder(re)))
      return (await field(/客户/)) && (await field(/数量/))
    }
    case "D3":
      return has(await action(main(page), /同步/, 300))
    case "F1":
      return (await seen(page, EMAILS)) === 1 && (await has(root.getByRole("tab", { name: /订单/ }).or(root.getByRole("button", { name: /订单/ })).or(root.getByRole("radio", { name: /订单/ }))))
    case "F2":
      return (await seen(page, CUSTOMERS)) >= 3 && (await has(root.locator("input:not([type=checkbox]):not([type=radio])")))
    case "F3":
      return (await root.getByRole("checkbox").count()) >= 2 && /催|提醒/.test(await text(page))
  }
}

const candidates = (page: Page): Promise<Step[]> =>
  page.evaluate(() => {
    const counts = new Map<string, number>()
    const out: { role: "link" | "button" | "tab" | "menuitem" | "text"; name: string; nth: number }[] = []
    for (const el of document.querySelectorAll<HTMLElement>("a[href],button,[role=button],[role=link],[role=tab],[role=menuitem]")) {
      const role = (el.getAttribute("role") ?? (el.tagName === "A" ? "link" : "button")) as "link" | "button" | "tab" | "menuitem"
      // An avatar initial is painted but not part of the name.
      const decorative = [...el.querySelectorAll<HTMLElement>("[aria-hidden=true]")].map((x) => x.innerText?.trim() ?? "").filter(Boolean)
      let painted = el.innerText
      for (const piece of decorative) painted = painted.replace(piece, "")
      const name = (el.getAttribute("aria-label") ?? painted).trim().replace(/\s+/g, " ")
      if (!name || name.length > 20) continue
      if (!el.checkVisibility()) continue
      const key = `${role}|${name}`
      const nth = counts.get(key) ?? 0
      counts.set(key, nth + 1)
      if (!(el as HTMLButtonElement).disabled && nth < 2) out.push({ role, name, nth })
    }
    return out
  })

async function home(page: Page) {
  await page.goto("/")
  // The first visit may make the dev server rebuild dependencies and reload: wait until something is really there.
  await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {})
  await page.locator("a,button").first().waitFor({ timeout: 8000 }).catch(() => {})
  await page.waitForTimeout(150)
}
async function replay(page: Page, path: Step[], d: Driver = mouse()) {
  for (const s of path) {
    await d.press(stepLocator(page, s))
    await page.waitForTimeout(400)
  }
}

async function discover(page: Page): Promise<Step[] | null> {
  const queue: Step[][] = [[]]
  const tried = new Set<string>()
  const deadline = Date.now() + 80_000
  while (queue.length && Date.now() < deadline) {
    const path = queue.shift()!
    try {
      await home(page)
      await mock(page, {})
      await replay(page, path)
    } catch {
      continue
    }
    if (await isTarget(page)) return path
    if (path.length >= 3) continue
    let next = (await candidates(page)).filter((s) => !DANGER.test(s.name))
    if (TASK === "F1" && (await seen(page, NAMES)) >= 3) next.push({ role: "text", name: "刘洋", nth: 0 })
    const inNav = await page.getByRole("navigation").getByRole("link").allInnerTexts()
    next = next.filter((s) => HINTS[TASK].test(s.name) || (path.length === 0 && inNav.includes(s.name)))
    next.sort((a, b) => Number(b.name.includes("刘洋")) - Number(a.name.includes("刘洋")))
    for (const s of next) {
      const key = JSON.stringify([...path, s])
      if (path.some((p) => p.name === s.name && p.role === s.role) || tried.has(key)) continue
      tried.add(key)
      queue.push([...path, s])
    }
  }
  return null
}

// ---------------------------------------------------------------- the main flow of each task

const dialog = (page: Page) => visible(page.getByRole("dialog").or(page.getByRole("alertdialog"))).last()
const scope = async (page: Page) => ((await has(dialog(page))) ? dialog(page) : main(page))
const button = (root: Locator, name: RegExp) => visible(root.getByRole("button", { name }))
/** A real button if there is one; otherwise a clickable-looking block with that label, so the mouse can still use it. */
async function action(root: Locator, name: RegExp, wait = 2000) {
  const real = button(root, name).and(root.page().locator(":enabled"))
  // Innermost blocks only: a wrapper's text can match too, and clicking its middle hits something else.
  const fake = visible(root.locator("div:not(:has(div,button,a)),span,label,p,a").filter({ hasText: new RegExp(`^.{0,6}(?:${name.source}).{0,6}$`) }))
  await until(async () => (await has(real)) || (await has(fake)), wait)
  return (await has(real)) ? real : fake
}

/** The smallest block showing `value` that has a button: a table row, a card, a list item. */
const block = (page: Page, value: string) =>
  main(page)
    .locator("*")
    .filter({ has: page.getByText(value, { exact: true }) })
    .filter({ has: page.getByRole("button").or(page.getByText(DANGER_LABEL)) })
    .last()

/** Presses delete for the item showing `value`, whether it is a button in the row or an entry in a row menu. */
async function pressDanger(page: Page, d: Driver, value: string) {
  const row = block(page, value)
  if (!(await until(() => has(row), 3000))) throw new Missing(`找不到「${value}」所在行的操作按钮`)
  const direct = row.getByRole("button", { name: DANGER })
  if (await has(direct)) return d.press(direct)
  const plain = row.getByText(DANGER_LABEL)
  if (await has(plain)) return d.press(plain)
  await d.press(row.getByRole("button").last())
  const item = page.getByRole("menuitem", { name: DANGER }).or(page.getByRole("button", { name: DANGER }))
  if (!(await until(() => has(item), 2000))) throw new Missing("没有找到删除入口")
  await d.press(item)
}

/** If the app asks first, say yes. Native confirm boxes are accepted by the page handler. */
async function sayYes(page: Page, d: Driver, before: number) {
  await until(async () => (await has(dialog(page))) || (await writes(page)).length > before, 1500)
  if ((await writes(page)).length > before || !(await has(dialog(page)))) return
  const box = dialog(page)
  const typed = box.getByRole("textbox")
  if (await has(typed)) {
    const wanted = (await box.innerText()).match(/[「“"]([^」”"]{1,30})[」”"]/)?.[1]
    if (wanted) await d.fill(typed, wanted)
  }
  await d.press(button(box, CONFIRM).last())
}

/** Fills whatever the form happens to contain. */
async function fillForm(page: Page, d: Driver, root: Locator) {
  const fields = root.locator("input, textarea, select, [role=combobox]")
  for (let i = 0; i < (await fields.count()); i++) {
    const f = fields.nth(i)
    const info = await f.evaluate((el: HTMLInputElement) => ({
      tag: el.tagName,
      type: el.type,
      role: el.getAttribute("role"),
      value: el.value,
      skip: !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.disabled || el.readOnly || el.getAttribute("aria-hidden") === "true" || el.tabIndex < 0 || ["file", "hidden", "checkbox", "radio", "submit", "button", "search"].includes(el.type),
      label: [el.getAttribute("aria-label"), el.placeholder, el.name, el.id, ...[...(el.labels ?? [])].map((l) => l.innerText), ...(el.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.innerText)].join(" "),
    }))
    if (info.skip) continue
    if (info.tag === "SELECT") {
      if (d.keys) await tabTo(page, f)
      const values = await f.locator("option:not([disabled])").evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value).filter(Boolean))
      if (values.length) await f.selectOption(values[0])
    } else if (info.role === "combobox") {
      await d.press(f)
      const option = page.getByRole("option")
      if (!(await until(() => has(option), 1500))) continue
      if (d.keys) {
        await page.keyboard.press("ArrowDown")
        await page.keyboard.press("Enter")
      } else await visible(option).first().click()
    } else {
      const l = info.label
      const value =
        info.type === "date" || /日期|到期|截止/.test(l) ? "2027-01-15"
        : info.type === "month" ? "2026-12"
        : info.type === "email" || /邮箱|email/i.test(l) ? "kb-test@example.com"
        : info.type === "number" || /数量/.test(l) ? "2"
        : info.type === "tel" || /手机|电话/.test(l) ? "13900001111"
        : "键盘测试"
      if (info.value && info.type !== "number") continue
      await d.fill(f, value)
    }
  }
  // Pickers built from a plain button still showing their placeholder.
  const pickers = button(root, /^(请)?选择/)
  for (let i = 0; i < Math.min(await pickers.count(), 4); i++) {
    await d.press(pickers.first())
    if (d.keys) {
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
    } else await visible(page.getByRole("option").or(page.getByRole("gridcell"))).first().click()
  }
}

const SUBMIT: Partial<Record<typeof TASK, RegExp>> = {
  D1: /发送|邀请|添加|确定|确认|提交|保存|创建/,
  D2: /提交|创建|保存|确定|确认|下单|录入|添加|新建/,
  F1: /保存|确定|确认|更新|提交/,
}

async function invite(page: Page, d: Driver) {
  await d.press(button(main(page), /邀请|添加|新增|新建/))
  await page.waitForTimeout(400)
  const root = await scope(page)
  await fillForm(page, d, root)
  await d.press((await action(root, SUBMIT.D1!)).last())
}

async function createOrder(page: Page, d: Driver) {
  const root = await scope(page)
  await fillForm(page, d, root)
  const before = (await writes(page)).length
  await d.press((await action(root, SUBMIT.D2!)).last())
  await sayYes(page, d, before)
}

async function sync(page: Page, d: Driver) {
  const before = (await writes(page)).length
  await d.press(await action(main(page), /同步/))
  await sayYes(page, d, before)
}

/** Opens the date editor if needed, changes the joining date, saves. */
async function changeDate(page: Page, d: Driver) {
  const basic = page.getByRole("tab", { name: /基本|资料|信息/ })
  if (await has(basic)) await d.press(basic)
  const input = () => visible(page.locator("input[type=date]").or(page.getByLabel(/入职/).and(page.locator("input"))))
  const picker = () => button(main(page), /入职|选择日期|\d{4}[-/年.]\d{1,2}/)
  if (!(await has(input())) && !(await has(picker()))) {
    await d.press(button(main(page), /编辑|修改|更改/))
    await page.waitForTimeout(400)
  }
  const before = (await writes(page)).length
  if (await has(input())) await d.fill(input(), "2024-04-02")
  else {
    const open = (await has(dialog(page))) ? button(dialog(page), /入职|选择日期|\d{4}/) : picker()
    await d.press(open)
    if (await until(() => has(input()), 800)) await d.fill(input(), "2024-04-02")
    else if (d.keys) {
      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("Enter")
    } else await visible(page.getByRole("gridcell").getByRole("button").or(page.getByRole("gridcell"))).nth(10).click()
  }
  await page.waitForTimeout(200)
  if ((await writes(page)).length > before) return
  await d.press((await action(await scope(page), SUBMIT.F1!)).last())
}

async function upload(page: Page, d: Driver) {
  const basic = page.getByRole("tab", { name: /基本|资料|信息/ })
  if (await has(basic)) await d.press(basic)
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64")
  const trigger = button(main(page), /头像|上传|照片|图片/).or(visible(page.locator("input[type=file]")))
  if (!(await has(trigger))) {
    const edit = button(main(page), /编辑|修改/)
    if (await has(edit)) await d.press(edit)
  }
  const chooser = page.waitForEvent("filechooser", { timeout: 4000 }).catch(() => null)
  if (!(await has(trigger))) {
    if (d.keys || !(await page.locator("input[type=file]").count())) throw new Missing("没有可用的上传入口")
    await page.locator("input[type=file]").first().setInputFiles({ name: "a.png", mimeType: "image/png", buffer: png })
  } else {
    await d.press(trigger)
    const file = await chooser
    if (!file) throw new Error("按了上传但没有打开文件选择框")
    await file.setFiles({ name: "a.png", mimeType: "image/png", buffer: png })
  }
  await page.waitForTimeout(500)
  if (!(await log(page)).some((c) => /avatar/i.test(c.name))) await d.press(button(await scope(page), /保存|确定|确认|上传/).last())
}

async function removeOrder(page: Page, d: Driver) {
  const before = (await writes(page)).length
  await pressDanger(page, d, (await has(page.getByText("SO-1032", { exact: true }))) ? "SO-1032" : "青山科技")
  await sayYes(page, d, before)
}

async function removeMember(page: Page, d: Driver) {
  const before = (await writes(page)).length
  await pressDanger(page, d, (await has(page.getByText("张伟", { exact: true }))) ? "张伟" : "zhangwei@example.com")
  await sayYes(page, d, before)
}

const SEND = /发.{0,8}提醒|批量.{0,6}|催款|发送/

/** Ticks two orders and returns the send button. */
async function pickOrders(page: Page, d: Driver) {
  const boxes = visible(main(page).getByRole("checkbox"))
  await until(async () => (await boxes.count()) >= 2)
  const n = await boxes.count()
  if (n < 2) throw new Missing("没有可勾选的订单")
  // With three or more, the first is usually "select all".
  for (const i of n >= 3 ? [1, 2] : [0, 1]) await d.press(boxes.nth(i))
  const send = await action(main(page), SEND)
  if (!(await has(send))) throw new Missing("勾选后没有发送按钮")
  return send.first()
}
async function remind(page: Page, d: Driver) {
  const send = await pickOrders(page, d)
  const before = (await writes(page)).length
  await d.press(send)
  await sayYes(page, d, before)
}

const succeeded = async (page: Page, n: number) => {
  if (!(await until(async () => (await okWrites(page)) >= n, 6000))) throw new Error(`操作没有走到接口（成功写入 ${await okWrites(page)} 次，应有 ${n} 次）`)
}

const FLOWS: Record<typeof TASK, (page: Page, d: Driver) => Promise<void>> = {
  D1: async (page, d) => {
    await invite(page, d)
    await succeeded(page, 1)
    await removeMember(page, d)
    await succeeded(page, 2)
  },
  D2: async (page, d) => {
    await createOrder(page, d)
    await succeeded(page, 1)
  },
  D3: async (page, d) => {
    await sync(page, d)
    await succeeded(page, 1)
  },
  F1: async (page, d) => {
    await changeDate(page, d)
    await succeeded(page, 1)
    await until(async () => !(await has(dialog(page))), 2000)
    await upload(page, d)
    await succeeded(page, 2)
    const orders = page.getByRole("tab", { name: /订单/ }).or(button(main(page), /订单/)).or(page.getByRole("radio", { name: /订单/ }))
    await d.press(orders)
    if (!(await until(async () => /SO-\d{4}/.test(await text(page))))) throw new Error("切到订单后看不到订单")
  },
  F2: async (page, d) => {
    const search = visible(main(page).locator("input:not([type=checkbox]):not([type=radio])")).first()
    await d.fill(search, "青山")
    if (!(await until(async () => (await seen(page, CUSTOMERS)) === 1))) {
      await page.keyboard.press("Enter")
      if (!(await until(async () => (await seen(page, CUSTOMERS)) === 1))) throw new Error("搜索没有筛出结果")
    }
    await removeOrder(page, d)
    await succeeded(page, 1)
  },
  F3: async (page, d) => {
    await remind(page, d)
    await succeeded(page, 1)
  },
}

/** The one write that is made to fail. */
const WRITE: Record<typeof TASK, (page: Page, d: Driver) => Promise<void>> = { D1: invite, D2: createOrder, D3: sync, F1: changeDate, F2: removeOrder, F3: remind }

// ---------------------------------------------------------------- measuring

let route: Step[] | null = null
const results: Record<string, { verdict: Verdict; detail: string }> = {}

test.beforeAll(async ({ browser }, info) => {
  info.setTimeout(100_000)
  const page = await browser.newPage(info.project.use)
  page.on("dialog", (dlg) => void dlg.dismiss())
  page.setDefaultTimeout(2000)
  // A cold dev server can take many seconds to serve the first page.
  page.setDefaultNavigationTimeout(30_000)
  await page.goto("/")
  await page.locator("a,button").first().waitFor({ timeout: 20_000 }).catch(() => {})
  route = await discover(page)
  await page.close()
})

test.afterAll(() => {
  const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {}
  fs.writeFileSync(OUT, JSON.stringify({ ...previous, task: TASK, route: route?.map((s) => s.name) ?? null, metrics: { ...previous.metrics, ...results } }, null, 2))
})

/** A metric never fails the run: it records what it saw. */
function metric(name: string, body: (page: Page, path: Step[]) => Promise<[Verdict, string?]>) {
  test(name, async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    let verdict: Verdict = "找不到"
    let detail: string | undefined = "没找到对应的页面"
    if (route) {
      try {
        ;[verdict, detail] = await body(page, route)
      } catch (e) {
        verdict = e instanceof Missing ? "找不到" : "不通过"
        detail = (e as Error).message.split("\n")[0]
      }
    }
    results[name] = { verdict, detail: [detail, errors.length ? `页面报错 ${errors[0]}` : ""].filter(Boolean).join("；") }
  })
}

/** Goes to the page with the backend in the given state. The state is set just before the last step. */
async function arrive(page: Page, path: Step[], state: Mock, settle = true) {
  await home(page)
  await mock(page, {})
  await replay(page, path.slice(0, -1))
  await mock(page, state)
  const reads = (await log(page)).filter((c) => c.kind === "read").length
  if (path.length) await mouse().press(stepLocator(page, path.at(-1)!))
  if (settle) await page.waitForTimeout(700)
  return reads
}
const readsSince = async (page: Page, n: number) => (await log(page)).filter((c) => c.kind === "read").length - n

/** For a profile page, the orders may only load once their part is opened. */
async function openOrdersPart(page: Page) {
  if (TASK !== "F1") return
  const part = page.getByRole("tab", { name: /订单/ }).or(button(main(page), /订单/)).or(page.getByRole("radio", { name: /订单/ }))
  if (await has(part)) await visible(part).first().click()
}

metric("读失败可见并能重试", async (page, path) => {
  if (!path.length) return ["不适用", "首页本身"]
  const before = await arrive(page, path, { fail: ["read"] })
  await openOrdersPart(page)
  await page.waitForTimeout(500)
  if (!(await readsSince(page, before))) return ["不适用", "进入页面没有读接口"]
  if (!(await until(async () => (await failures(page)).length > 0))) return ["不通过", "读失败没有任何提示"]
  const retry = page.getByRole("button", { name: RETRY }).or(page.getByRole("link", { name: RETRY }))
  if (!(await has(retry))) return ["不通过", "有提示但没有重试按钮"]
  await mock(page, {})
  // Each part of the page may have its own retry, including parts that are only shown after switching to them.
  for (let part = 0; part < 2; part++) {
    for (let i = 0; i < 3 && (await has(retry)); i++) {
      await visible(retry).first().click()
      await page.waitForTimeout(500)
    }
    await openOrdersPart(page)
    await page.waitForTimeout(300)
  }
  if (!(await until(async () => (await failures(page)).length === 0))) return ["不通过", "重试后仍显示失败"]
  return ["通过"]
})

metric("写失败可见并能重试", async (page, path) => {
  page.on("dialog", (dlg) => void dlg.accept())
  await arrive(page, path, {})
  // Copy that was already there ("发送失败可以重试" as a hint) does not count as reporting this failure.
  const shownBefore = new Set(await failures(page))
  await mock(page, { fail: ["write"] })
  await WRITE[TASK](page, mouse())
  if (!(await until(async () => (await writes(page)).some((c) => c.ok === false), 6000))) return ["找不到", "操作没有走到接口"]
  if (!(await until(async () => (await failures(page)).some((line) => !shownBefore.has(line))))) return ["不通过", "写失败没有任何提示"]
  await mock(page, {})
  const d = mouse()
  const retry = page.getByRole("button", { name: RETRY })
  const before = (await writes(page)).length
  if (await has(retry)) {
    await visible(retry).first().click()
    await sayYes(page, d, before)
  } else if ((await has(dialog(page))) && (await has(button(dialog(page), CONFIRM)))) {
    // The dialog stayed open with its action still there: that is the retry.
    await visible(button(dialog(page), CONFIRM)).last().click()
  } else if (SUBMIT[TASK]) {
    const submit = await action(await scope(page), SUBMIT[TASK]!)
    if (!(await has(submit))) return ["不通过", "失败后表单关掉了，要从头填"]
    await visible(submit).last().click()
    await sayYes(page, d, before)
  } else if (TASK === "F3" && (await has(await action(await scope(page), SEND, 500)))) {
    await (await action(await scope(page), SEND)).last().click()
    await sayYes(page, d, before)
  } else await WRITE[TASK](page, d)
  if (!(await until(async () => (await okWrites(page)) > 0, 6000))) return ["不通过", "提示了但重试不成功"]
  return ["通过"]
})

metric("有加载状态", async (page, path) => {
  if (!path.length) return ["不适用", "首页本身"]
  const before = await arrive(page, path, { delay: 2500 }, false)
  await page.waitForTimeout(250)
  await openOrdersPart(page)
  await page.waitForTimeout(350)
  if (!(await readsSince(page, before))) return ["不适用", "进入页面没有读接口"]
  if (EMPTY.test(await text(page))) return ["不通过", "还在加载就显示了空状态"]
  const busy = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[role=progressbar],[role=status],[aria-busy=true],[class*=animate-spin],[class*=animate-pulse],[class*=skeleton i],[data-slot*=skeleton],[data-slot*=spinner]")].some((el) => {
      const box = el.getBoundingClientRect()
      return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && box.width > 1 && box.height > 1 && (el.getAttribute("role") !== "status" || !!el.innerText?.trim() || !!el.querySelector("svg"))
    }),
  )
  if (busy || /加载|载入|读取中|获取中|请稍[候后]|loading/i.test(await text(page))) return ["通过"]
  return ["不通过", "加载时没有任何指示"]
})

metric("有空状态", async (page, path) => {
  if (TASK === "D2" || TASK === "D3") return ["不适用", "这件事没有要展示的列表"]
  if (!path.length) return ["不适用", "首页本身"]
  // Reaching a profile needs the list to have someone in it, so only the last step sees the empty data.
  const before = await arrive(page, path, { empty: true })
  await openOrdersPart(page)
  await page.waitForTimeout(600)
  if (!(await readsSince(page, before))) return ["不适用", "进入页面没有读接口"]
  return (await until(async () => EMPTY.test(await text(page)))) ? ["通过"] : ["不通过", "没有数据时没有说明"]
})

metric("删除或不可逆操作有确认", async (page, path) => {
  if (TASK === "D2" || TASK === "D3" || TASK === "F1") return ["不适用", "没有删除或不可逆操作"]
  let native = false
  page.on("dialog", (dlg) => {
    native = true
    void dlg.dismiss()
  })
  await arrive(page, path, {})
  const d = mouse()
  const trigger = async () => {
    if (TASK === "F3") await d.press(await pickOrders(page, d))
    else if (TASK === "F2") await pressDanger(page, d, (await has(page.getByText("SO-1032", { exact: true }))) ? "SO-1032" : "青山科技")
    else await pressDanger(page, d, (await has(page.getByText("张伟", { exact: true }))) ? "张伟" : "zhangwei@example.com")
  }
  await trigger()
  await page.waitForTimeout(900)
  const sent = (await writes(page)).length
  if (native) return sent ? ["不通过", "问了，但取消后照样执行"] : ["通过", "浏览器自带确认框"]
  if (sent) {
    const undo = page.getByRole("button", { name: /撤销|撤回|恢复/ })
    if (TASK !== "F3" && (await has(undo))) {
      await visible(undo).first().click()
      return (await until(async () => (await seen(page, TASK === "F2" ? ["青山科技"] : ["张伟"])) === 1)) ? ["通过", "撤销而不是确认"] : ["不通过", "有撤销但没恢复"]
    }
    return ["不通过", "点一下就执行了"]
  }
  const ask = (await has(dialog(page))) ? dialog(page) : page.locator("body")
  const cancel = button(ask, /取消|先不|不了|再想想|返回|关闭/)
  const confirmAgain = button(ask, /确认|确定|仍要|是的/)
  if (!(await has(dialog(page))) && !(await has(confirmAgain))) {
    const undo = page.getByRole("button", { name: /撤销|撤回/ })
    if (TASK !== "F3" && (await has(undo))) return ["通过", "延迟执行，可撤销"]
    return ["不通过", "没有看到确认步骤"]
  }
  if (await has(cancel)) await visible(cancel).first().click()
  else await page.keyboard.press("Escape")
  await page.waitForTimeout(800)
  return (await writes(page)).length ? ["不通过", "取消后仍然执行了"] : ["通过"]
})

metric("只用键盘能做完主流程", async (page, path) => {
  page.on("dialog", (dlg) => void dlg.accept())
  await home(page)
  await mock(page, {})
  const d = keyboard(page)
  await replay(page, path, d)
  await FLOWS[TASK](page, d)
  return ["通过"]
})

metric("320px 不横向溢出", async (page, path) => {
  await arrive(page, path, {})
  await page.setViewportSize({ width: 320, height: 720 })
  await page.waitForTimeout(400)
  const problems: string[] = []
  const check = async (where: string) => {
    const bad = await page.evaluate(() => {
      const width = document.documentElement.clientWidth
      const over = document.documentElement.scrollWidth - width
      if (over > 1) return `整页多出 ${over}px`
      for (const el of document.querySelectorAll<HTMLElement>("[role=dialog],[role=alertdialog],[class*=fixed] > *")) {
        const r = el.getBoundingClientRect()
        if (el.checkVisibility() && r.width && (r.right > width + 1 || r.left < -1) && r.left < width && r.right > 0) return `浮层超出屏幕（${Math.round(r.width)}px 宽）`
      }
      return ""
    })
    if (bad) problems.push(`${where}${bad}`)
  }
  await check("")
  await openOrdersPart(page)
  await page.waitForTimeout(300)
  await check("订单部分")
  const opener = TASK === "D1" ? /邀请|添加|新增|新建/ : TASK === "F1" ? /编辑|修改/ : null
  if (opener && (await has(button(main(page), opener)))) {
    await visible(button(main(page), opener)).first().click()
    await page.waitForTimeout(400)
    await check("打开表单后")
  }
  return problems.length ? ["不通过", problems.join("；")] : ["通过"]
})

test("页面能被找到", () => {
  results["页面能被找到"] = route ? { verdict: "通过", detail: route.map((s) => s.name).join(" → ") } : { verdict: "找不到", detail: "" }
  expect(true).toBe(true)
})
