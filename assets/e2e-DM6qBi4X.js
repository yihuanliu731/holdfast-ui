const e=`import type { Locator, Page } from "@playwright/test"

import type { DataGridColumn } from "./component"
import { expect, expectFocusKept, open, settled, test } from "../../tests/helpers"

// The type of a value follows from its \`accessor\`. \`tsc\` fails if one of these stops being true.
interface Item { name: string; price: number }
export const typed: DataGridColumn<Item>[] = [
  { accessor: "price", header: "Price", cell: (price) => price.toFixed(2), onEdit: (price) => (price === null ? 0 : Math.round(price)) },
  { accessor: "name", header: "Name", onEdit: (name) => name.trim() },
  // @ts-expect-error a number can be cleared, and then it is null
  { accessor: "price", header: "Price", onEdit: (price) => Math.round(price) },
  { id: "loud", accessor: (item) => item.name.toUpperCase(), header: "Loud" },
  // @ts-expect-error there is no such field
  { accessor: "cost", header: "Cost" },
  // @ts-expect-error a value that is worked out needs an id
  { accessor: (item) => item.price * 2, header: "Twice" },
]

const scene = { c: "data-grid", demo: "one" }
const cell = (page: Page, row: string, column: string) => page.locator(\`tr[data-key="\${row}"] td[data-col="\${column}"]\`)
const head = (page: Page, column: string) => page.locator(\`th[data-col="\${column}"]\`)
const names = (page: Page) => page.locator("tr[data-key]").evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.key).join(""))
async function middle(target: Locator) {
  const box = (await target.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}
const width = async (target: Locator) => Math.round((await target.boundingBox())!.width)

test("works by keyboard alone: walk, sort, select, edit", async ({ page }) => {
  await open(page, scene)
  await page.keyboard.press("Tab")
  await expect(page.getByRole("button", { name: "Name" })).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Enter")
  await expect(head(page, "price")).toHaveAttribute("aria-sort", "ascending")
  expect(await names(page)).toBe("badec")
  await page.keyboard.press("Enter")
  await expect(head(page, "price")).toHaveAttribute("aria-sort", "descending")
  await page.keyboard.press("ArrowDown")
  await expect(cell(page, "c", "price")).toBeFocused()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Shift+Space")
  await expect(page.getByTestId("selected")).toHaveText("c,e,d")
  await page.keyboard.press("Enter")
  await page.keyboard.type("8")
  await page.keyboard.press("Enter")
  // It moves up to its new place, and the focus goes with it.
  await expect.poll(() => names(page)).toBe("cdeab")
  await expect(cell(page, "d", "price")).toHaveText("8")
  await expect(cell(page, "d", "price")).toBeFocused()
  await page.keyboard.press("ControlOrMeta+a")
  await expect(page.getByRole("checkbox", { name: "Select all rows" })).toBeChecked()
})

test("a missing value comes last, whichever way it is sorted", async ({ page }) => {
  await open(page, scene)
  await head(page, "stock").getByRole("button").click()
  await expect.poll(() => names(page)).toBe("daecb")
  await head(page, "stock").getByRole("button").click()
  await expect.poll(() => names(page)).toBe("ceadb")
  await head(page, "stock").getByRole("button").click()
  await expect.poll(() => names(page)).toBe("abcde")
})

test("a column follows the hand while its width is pulled, and Escape gives the old width back", async ({ page }) => {
  await open(page, scene)
  const kind = head(page, "kind"), before = await width(kind), name = await width(head(page, "name")), grip = await middle(page.locator("[data-resize=kind]"))
  await page.mouse.move(grip.x, grip.y)
  await page.mouse.down()
  await page.mouse.move(grip.x + 60, grip.y + 80, { steps: 6 })
  expect(await width(kind)).toBe(before + 60)
  expect(await width(head(page, "name"))).toBe(name)
  await page.keyboard.press("Escape")
  await page.mouse.up()
  expect(await width(kind)).toBe(before)
  await expect(page.getByTestId("layout")).toHaveText("")
  await page.mouse.move(grip.x, grip.y)
  await page.mouse.down()
  await page.mouse.move(grip.x - 400, grip.y, { steps: 6 })
  await page.mouse.up()
  // Never so narrow that it cannot be found again.
  expect(await width(kind)).toBe(64)
  await expect(page.getByTestId("layout")).toContainText('"kind":64')
})

test("a double click on the edge makes a column as wide as what is in it", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "worst" })
  const name = head(page, "name")
  await page.locator("[data-resize=name]").dblclick()
  await expect.poll(() => width(name)).toBeGreaterThan(300)
  await expect.poll(() => cell(page, "k1", "name").locator("[data-fit]").evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(false)
})

test("a lifted column goes where it is let go, by hand and by keyboard, and back with Escape", async ({ page }) => {
  await open(page, scene)
  const order = () => page.locator("th[data-col]").evaluateAll((all) => all.map((th) => (th as HTMLElement).dataset.col).filter((id) => !id!.startsWith("#")).join(" "))
  const from = await middle(head(page, "stock")), to = await middle(head(page, "kind"))
  const carry = async () => {
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(to.x, to.y, { steps: 8 })
    await page.waitForTimeout(60)
  }
  await carry()
  await page.keyboard.press("Escape")
  await page.mouse.up()
  expect(await order()).toBe("name kind price stock")
  await expect(page.locator("[data-landing]")).toHaveCount(0)
  await settled(page)
  await carry()
  await page.mouse.up()
  await expect.poll(order).toBe("name stock kind price")
  // Letting go is not a press: nothing was sorted. The focus goes along.
  await expect(head(page, "stock")).toHaveAttribute("aria-sort", "none")
  await expect(head(page, "stock").getByRole("button")).toBeFocused()
  await page.keyboard.press("Alt+ArrowRight")
  await expect.poll(order).toBe("name kind stock price")
  await expect(head(page, "stock").getByRole("button")).toBeFocused()
  // The first column names the row and stays.
  await page.keyboard.press("Alt+ArrowLeft")
  await page.keyboard.press("Alt+ArrowLeft")
  await expect.poll(order).toBe("name stock kind price")
})

test("boxes can be ticked in one stroke, and Shift ticks a stretch", async ({ page }) => {
  await open(page, scene)
  const box = (row: string) => page.locator(\`tr[data-key="\${row}"] [data-check]\`), a = await middle(box("a")), d = await middle(box("d"))
  await page.mouse.move(a.x, a.y)
  await page.mouse.down()
  await page.mouse.move(d.x, d.y, { steps: 6 })
  await expect(page.getByTestId("selected")).toHaveText("a,b,c,d")
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("selected")).toHaveText("")
  await box("b").click()
  await box("e").click({ modifiers: ["Shift"] })
  await expect(page.getByTestId("selected")).toHaveText("b,c,d,e")
  await expect(page.getByRole("checkbox", { name: "Select all rows" })).toHaveAttribute("aria-checked", "mixed")
})

test("saves a cell once, and when that fails the field stays open and says why", async ({ page }) => {
  await open(page, scene)
  await cell(page, "a", "price").dblclick()
  const field = page.getByRole("textbox", { name: "Price of Apple" })
  await expect(field).toBeFocused()
  await field.fill("a lot")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("alert")).toHaveText("This has to be a number.")
  await expect(page.getByTestId("calls")).toHaveText("0")
  await field.fill("500")
  for (let i = 0; i < 4; i++) await page.keyboard.press("Enter")
  await expect(page.getByRole("alert")).toHaveText("Nobody would pay that.")
  await expect(page.getByTestId("calls")).toHaveText("1")
  await expect(field).toHaveValue("500")
  await page.keyboard.press("Escape")
  await expect(cell(page, "a", "price")).toHaveText("3")
  await expect(cell(page, "a", "price")).toBeFocused()
})

test("a thousand rows: only those in sight are drawn, and the focus survives the way to the last one", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "worst" })
  const drawn = () => page.locator("tr[data-key]").count()
  expect(await drawn()).toBeLessThan(40)
  await page.keyboard.press("Tab")
  await page.keyboard.press("ControlOrMeta+End")
  await expect(cell(page, "k999", "c7")).toBeFocused()
  await expect(cell(page, "k999", "c7")).toBeInViewport()
  await page.locator("[data-slot=data-grid] .overflow-auto").evaluate((element) => { element.scrollTop = 0 })
  await expect(cell(page, "k0", "name")).toBeVisible()
  await expectFocusKept(page)
  expect(await drawn()).toBeLessThan(40)
  await page.keyboard.press("ArrowUp")
  await expect(cell(page, "k998", "c7")).toBeInViewport()
})

/** Opens the field of a cell, types, and presses Enter. */
async function type(page: Page, row: string, column: string, text: string) {
  await expect(page.getByRole("textbox")).toHaveCount(0)
  await cell(page, row, column).dblclick()
  await page.getByRole("textbox").fill(text)
  await page.keyboard.press("Enter")
}

test("an empty cell among numbers takes a number, refuses what is none, and can be emptied again", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "kinds" })
  const log = page.getByTestId("log")
  await type(page, "a", "stock", "abc")
  await expect(page.getByRole("alert")).toHaveText("This has to be a number.")
  await expect(page.getByRole("textbox")).toHaveValue("abc")
  await expect(log).toHaveText("")
  await page.getByRole("textbox").fill("1,200")
  await page.keyboard.press("Enter")
  await expect(cell(page, "a", "stock")).toHaveText("1,200")
  await expect(log).toHaveText("1200")
  await type(page, "b", "stock", "")
  await expect(cell(page, "b", "stock")).toHaveText("")
  await expect(log).toHaveText("1200 null")
  // Nothing in this column says what it holds, but the column does.
  await type(page, "a", "rank", "first")
  await expect(page.getByRole("alert")).toHaveText("This has to be a number.")
  await page.getByRole("textbox").fill("1")
  await page.keyboard.press("Enter")
  await expect(log).toHaveText("1200 null 1")
  // Looked at and left as it was: nothing to save.
  await cell(page, "a", "note").dblclick()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("textbox")).toHaveCount(0)
  await expect(log).toHaveText("1200 null 1")
})

test("saves with anything that can be waited for, and a refusal at once says why as well", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "kinds" })
  await type(page, "a", "note", "Heavy")
  await expect(cell(page, "a", "note")).toHaveText("Heavy")
  await expect(page.getByTestId("log")).toHaveText('"Heavy"')
  await type(page, "a", "owner", "Chen")
  await expect(page.getByRole("alert")).toHaveText("That is decided elsewhere.")
  await expect(page.getByRole("textbox")).toHaveValue("Chen")
})

test("in a dialog a press selects a cell and opens nothing, and a double click edits", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "dialog" })
  await cell(page, "a", "kind").click()
  await expect(page.locator("[data-fold]")).toHaveCount(0)
  await cell(page, "a", "price").dblclick()
  await expect(page.getByRole("textbox", { name: "Price of Apple" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("textbox")).toHaveCount(0)
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(cell(page, "a", "price")).toBeFocused()
  await page.getByRole("button", { name: "Details of Apple" }).click()
  await expect(page.locator("[data-fold]")).toHaveCount(1)
})

test("a table inside of a row keeps its presses, keys and columns to itself", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "dialog" })
  await page.getByRole("button", { name: "Details of Banana" }).click()
  const inner = page.getByRole("grid", { name: "Kinds of Banana" }), outer = page.getByRole("grid", { name: "Fruit" })
  await inner.locator('tr[data-key="a"] [data-check]').click()
  await expect(inner.locator('tr[data-key="a"]')).toHaveAttribute("aria-selected", "true")
  await expect(page.getByTestId("selected")).toHaveText("")
  await inner.locator('tr[data-key="a"] td[data-col="price"]').click()
  await page.keyboard.press("ArrowDown")
  await expect(inner.locator('tr[data-key="b"] td[data-col="price"]')).toBeFocused()
  await page.keyboard.press("Space")
  await expect(inner.locator('tr[data-key="b"]')).toHaveAttribute("aria-selected", "true")
  await expect(page.getByTestId("selected")).toHaveText("")
  // Making a column of the outer table wider leaves the ones in it alone.
  const name = inner.locator("th[data-col=name]"), before = await width(name), grip = await middle(outer.locator("[data-resize=name]").first())
  await page.mouse.move(grip.x, grip.y)
  await page.mouse.down()
  await page.mouse.move(grip.x + 30, grip.y, { steps: 4 })
  expect(await width(name)).toBe(before)
  await page.mouse.up()
  expect(await width(name)).toBe(before)
})

test("from right to left, widths, columns and arrow keys follow the hand as it moves", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "rtl" })
  const order = () => page.locator("th[data-col]").evaluateAll((all) => all.map((th) => (th as HTMLElement).dataset.col).filter((id) => !id!.startsWith("#")).join(" "))
  const kind = head(page, "kind"), before = await width(kind), grip = await middle(page.locator("[data-resize=kind]"))
  // The edge that is pulled is on the left of the column.
  expect(Math.abs(grip.x - (await kind.boundingBox())!.x)).toBeLessThan(6)
  await page.mouse.move(grip.x, grip.y)
  await page.mouse.down()
  await page.mouse.move(grip.x - 40, grip.y, { steps: 6 })
  expect(await width(kind)).toBe(before + 40)
  const rule = await page.locator("[data-slot=data-grid] .w-px").evaluate((line) => line.getBoundingClientRect().x)
  expect(Math.abs(rule - (await kind.boundingBox())!.x)).toBeLessThan(2)
  await page.keyboard.press("Escape")
  await page.mouse.up()
  expect(await width(kind)).toBe(before)

  const from = await middle(head(page, "stock")), to = await middle(kind)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 40 })
  await page.waitForTimeout(400)
  // What was lifted is in the hand, and the others have made room for it.
  const board = (await page.locator("[data-slot=data-grid] [inert]").boundingBox())!
  expect(Math.abs(board.x + board.width / 2 - to.x)).toBeLessThan(10)
  expect((await kind.boundingBox())!.x).toBeLessThan(to.x - 60)
  await page.mouse.up()
  await expect.poll(order).toBe("name stock kind price")
  await expect(head(page, "stock").getByRole("button")).toBeFocused()
  await page.keyboard.press("Alt+ArrowLeft")
  await expect.poll(order).toBe("name kind stock price")
  await expect(head(page, "stock").getByRole("button")).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(kind.getByRole("button")).toBeFocused()
  const was = await width(kind)
  await page.keyboard.press("Shift+ArrowLeft")
  await expect.poll(() => width(kind)).toBe(was + 16)
})

test("from right to left, the first column stays on the right, and the cell with the focus is never behind it", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "rtl", width: 440, height: 700 })
  const name = cell(page, "a", "name"), area = (await page.locator("[data-slot=data-grid] .overflow-auto").boundingBox())!
  const place = async () => { const box = (await name.boundingBox())!; return Math.round(area.x + area.width - box.x - box.width) }
  const rest = await place()
  await name.click()
  await page.keyboard.press("End")
  await expect(cell(page, "a", "stock")).toBeFocused()
  expect(Math.abs((await cell(page, "a", "stock").boundingBox())!.x - area.x)).toBeLessThan(2)
  expect(await place()).toBe(rest)
  for (const id of ["price", "kind"]) {
    await page.keyboard.press("ArrowRight")
    await expect(cell(page, "a", id)).toBeFocused()
    const box = (await cell(page, "a", id).boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual((await name.boundingBox())!.x + 1)
  }
})

const working = { c: "data-grid", demo: "working" }
const act = (page: Page, name: string) => page.getByRole("button", { name, exact: true })
const bar = (page: Page) => page.locator("[data-slot=selection-bar]")
const log = (page: Page) => page.getByTestId("log")
const place = async (target: Locator) => { const box = (await target.boundingBox())!; return [box.x, box.y, box.width].map(Math.round).join() }

test("the actions of a row show under the pointer or with the focus, and take no room from anybody", async ({ page }) => {
  await open(page, working)
  const edit = act(page, "Edit: Banana"), before = await place(cell(page, "b", "price")), area = (await page.locator("[data-slot=data-grid] .overflow-auto").boundingBox())!, price = (await cell(page, "b", "price").boundingBox())!
  // The last column goes up to the edge, as if there were no actions. Whole pixels leave a few over.
  expect(Math.abs(area.x + area.width - price.x - price.width)).toBeLessThan(5)
  await expect(edit).toHaveCSS("opacity", "0")
  await cell(page, "b", "kind").hover()
  await expect(edit).toHaveCSS("opacity", "1")
  await expect(act(page, "Edit: Cherry")).toHaveCSS("opacity", "0")
  expect(await place(cell(page, "b", "price"))).toBe(before)
  await edit.click()
  await expect(log(page)).toHaveText("edit b")
  // What loses something stands last, whatever its place in the list was.
  expect((await act(page, "Delete: Banana").boundingBox())!.x).toBeGreaterThan((await edit.boundingBox())!.x)
  await cell(page, "d", "name").focus()
  await expect(act(page, "Edit: Damson")).toHaveCSS("opacity", "1")
})

test("by keyboard alone: walk to an action of a row, delete, and the focus goes on to the next row", async ({ page }) => {
  await open(page, working)
  await cell(page, "b", "price").click()
  await page.keyboard.press("ArrowRight")
  await expect(act(page, "Edit: Banana")).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(act(page, "Delete: Banana")).toBeFocused()
  // Pressed again and again, it still happens once.
  for (let i = 0; i < 3; i++) await page.keyboard.press("Enter")
  await expect.poll(() => names(page)).toBe("acde")
  await expect(log(page)).toHaveText("delete b")
  await expect(act(page, "Delete: Cherry")).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.locator("[data-slot=live-region]").last()).toHaveText("Delete: Somebody else is eating it")
  await expect(act(page, "Delete: Elderberry")).toBeFocused()
})

test("a column let go before the next frame lands where the hand was, not where it was a frame ago", async ({ page }) => {
  await open(page, scene)
  const order = () => page.locator("th[data-col]").evaluateAll((all) => all.map((th) => (th as HTMLElement).dataset.col).filter((id) => !id!.startsWith("#")).join(" "))
  const from = await middle(head(page, "stock")), to = await middle(head(page, "kind"))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x - 10, from.y)
  await page.waitForTimeout(100)
  // The last of the way and the letting go, in one breath.
  await head(page, "stock").evaluate((th, { x, y }) => {
    const one = { bubbles: true, isPrimary: true, pointerId: 1, pointerType: "mouse", clientX: x, clientY: y }
    th.dispatchEvent(new PointerEvent("pointermove", { ...one, buttons: 1 }))
    th.dispatchEvent(new PointerEvent("pointerup", one))
  }, to)
  await expect.poll(order).toBe("name stock kind price")
  await page.mouse.up()
})

test("more than two actions share a menu, and the arrows still walk through the table", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "page" })
  await cell(page, "10481", "amount").click()
  await page.keyboard.press("ArrowRight")
  const first = page.locator('tr[data-key="10481"] [aria-haspopup=menu]')
  await expect(first).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("menu")).toHaveCount(0)
  await expect(page.locator('tr[data-key="10480"] [aria-haspopup=menu]')).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menuitem")).toHaveText(["Edit", "Duplicate", "Print the packing slip", "Delete"])
  await expect(page.getByRole("menuitem").first()).toBeFocused()
  await page.keyboard.press("End")
  await expect(page.getByRole("menuitem").last()).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator('tr[data-key="10480"]')).toHaveCount(0)
  await expect(page.locator('tr[data-key="10479"] [aria-haspopup=menu]')).toBeFocused()
})

test("the actions of a row stay at its end while the table scrolls sideways, and at the end of the way they cover nothing", async ({ page }) => {
  await open(page, { c: "data-grid", width: 760, height: 700 })
  const area = page.locator("[data-slot=data-grid] .overflow-auto"), box = (await area.boundingBox())!, row = page.locator("tr[data-key]").nth(1)
  const remind = row.getByRole("button", { name: /^Send a reminder/ }), print = row.getByRole("button", { name: /^Print/ })
  const gap = async () => { const at = (await print.boundingBox())!; return Math.round(box.x + box.width - at.x - at.width) }
  const rest = await gap()
  expect(rest).toBeLessThan(8)
  // At rest there is nothing: what lies there is a cell.
  expect(await page.evaluate(([x, y]) => document.elementsFromPoint(x!, y!).some((one) => one.closest("[data-col]")?.getAttribute("data-col")?.startsWith("#act") && getComputedStyle(one).opacity !== "0"), [box.x + box.width - 20, box.y + 60])).toBe(false)
  await area.evaluate((element) => { element.scrollLeft = 90 })
  expect(await gap()).toBe(rest)
  await area.evaluate((element) => { element.scrollLeft = element.scrollWidth })
  const last = (await row.locator("[data-col=placed]").boundingBox())!
  expect(last.x + last.width).toBeLessThanOrEqual((await remind.boundingBox())!.x)
  // The cell with the focus is not below them either.
  await area.evaluate((element) => { element.scrollLeft = 0 })
  await row.locator("[data-col=customer]").focus()
  for (const id of ["id", "state", "city", "items", "amount", "each", "placed"]) {
    await page.keyboard.press("ArrowRight")
    await expect(row.locator(\`[data-col=\${id}]\`)).toBeFocused()
    const at = (await row.locator(\`[data-col=\${id}]\`).boundingBox())!
    expect(at.x + at.width).toBeLessThanOrEqual((await remind.boundingBox())!.x + 7)
  }
})

test("where nothing scrolls, the actions make way for a cell that is reached by keyboard", async ({ page }) => {
  await open(page, working)
  await page.keyboard.press("Tab")
  await page.keyboard.press("ArrowDown")
  await expect(act(page, "Edit: Apple")).toHaveCSS("opacity", "1")
  for (let i = 0; i < 2; i++) await page.keyboard.press("ArrowRight")
  await expect(cell(page, "a", "price")).toBeFocused()
  await expect(act(page, "Edit: Apple")).toHaveCSS("opacity", "0")
  await page.keyboard.press("ArrowRight")
  await expect(act(page, "Edit: Apple")).toBeFocused()
  await expect(act(page, "Edit: Apple")).toHaveCSS("opacity", "1")
  // They step back for the bar, and the focus stays in the row.
  await page.keyboard.press("ControlOrMeta+a")
  await expect(act(page, "Edit: Apple")).toHaveCount(0)
  await expect(cell(page, "a", "price")).toBeFocused()
})

test("in a narrow table all actions are in one menu, in a place of 44 px that is always to be seen", async ({ page }) => {
  await open(page, { ...working, width: 390, height: 700 })
  const area = page.locator("[data-slot=data-grid] .overflow-auto"), more = act(page, "More for Banana"), edge = async () => Math.round((await cell(page, "b", "#act0").boundingBox())!.x)
  await expect(page.locator("th[data-col^='#act']")).toHaveCount(1)
  expect(await width(cell(page, "b", "#act0"))).toBe(44)
  await expect(more).toHaveCSS("opacity", "1")
  // The first column and the second are there from the start.
  const kind = (await cell(page, "b", "kind").boundingBox())!, before = await edge()
  expect(kind.x + kind.width).toBeLessThanOrEqual(before + 1)
  await area.evaluate((element) => { element.scrollLeft = element.scrollWidth })
  expect(await edge()).toBe(before)
  const price = (await cell(page, "b", "price").boundingBox())!
  expect(price.x + price.width).toBeLessThanOrEqual(before + 1)
  await more.click()
  await expect(page.getByRole("menuitem")).toHaveText(["Edit", "Delete"])
  await page.getByRole("menuitem", { name: "Edit" }).click()
  await expect(log(page)).toHaveText("edit b")
  await expect(more).toBeFocused()
})

test("in a narrow table one action alone is its own icon, not a menu with one thing in it", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "single", width: 390, height: 700 })
  const edit = act(page, "Edit: Banana")
  await expect(edit).toHaveCSS("opacity", "1")
  await expect(page.locator("tbody [aria-haspopup=menu]")).toHaveCount(0)
  expect(await width(cell(page, "b", "#act0"))).toBe(44)
  await edit.click()
  await expect(log(page)).toHaveText("edit b")
})

test("with rows selected, the line below turns into what can be done with them, and single rows step back", async ({ page }) => {
  await open(page, working)
  const foot = page.getByRole("button", { name: "View" }), high = () => page.locator("[data-slot=data-grid]").evaluate((element) => (element as HTMLElement).offsetHeight), before = await high()
  await expect(foot).toBeVisible()
  await cell(page, "a", "#check").click()
  await cell(page, "c", "#check").click()
  await expect(bar(page)).toHaveAttribute("data-open")
  await expect(foot).not.toBeVisible()
  await expect(act(page, "Edit: Apple")).toHaveCount(0)
  // Nothing below the table is pushed away.
  expect(await high()).toBe(before)
  await bar(page).getByRole("button", { name: "Export" }).click()
  await expect(bar(page).getByText("Exported").first()).toBeVisible()
  await expect(log(page)).toHaveText("export a,c")
  await expect(page.locator("[aria-selected=true]")).toHaveCount(2)
  await expect(bar(page).getByRole("button", { name: "Send" })).toBeVisible()
  // It fails, says why, and works the second time.
  await bar(page).getByRole("button", { name: "Send" }).click()
  await expect(bar(page).getByText("No connection. Nothing was sent.")).toBeVisible()
  await expect(page.locator("[aria-selected=true]")).toHaveCount(2)
  await bar(page).getByRole("button", { name: "Try again" }).click()
  await expect(log(page)).toHaveText("export a,c, send a,c")
  await expect(page.locator("[aria-selected=true]")).toHaveCount(0)
  await expect(foot).toBeVisible()
  await expect(act(page, "Edit: Apple")).toHaveCount(1)
})

test("of a table longer than the window, what can be done with the selection is in sight all the same", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "long", width: 1280, height: 700 })
  await expect(page.getByRole("button", { name: "View" })).not.toBeInViewport()
  await cell(page, "n1", "#check").click()
  await expect(bar(page).getByRole("button", { name: "Export" })).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  // At its end it is back in its own place.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const table = (await page.locator("[data-slot=data-grid]").boundingBox())!, foot = (await bar(page).boundingBox())!
  expect(Math.abs(table.y + table.height - foot.y - foot.height)).toBeLessThan(8)
})

test("by keyboard alone: select, F6, delete, confirm, and the focus is back in the table", async ({ page }) => {
  await open(page, working)
  await cell(page, "b", "name").click()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Space")
  await page.keyboard.press("F6")
  await expect(bar(page).getByRole("button", { name: "Export" })).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Enter")
  await expect(bar(page).getByRole("button", { name: "Cancel" })).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await page.waitForTimeout(400)
  await page.keyboard.press("Enter")
  await expect.poll(() => names(page)).toBe("ade")
  await expect(cell(page, "d", "name")).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expect(cell(page, "a", "name")).toBeFocused()
  await page.keyboard.press("Space")
  await expect(bar(page)).toHaveAttribute("data-open")
  await page.keyboard.press("Escape")
  await expect(page.locator("[aria-selected=true]")).toHaveCount(0)
  await expect(cell(page, "a", "name")).toBeFocused()
})

test("with everything on the page selected, it asks whether you mean all of them", async ({ page }) => {
  await open(page, working)
  await cell(page, "a", "#check").click()
  await expect(bar(page).getByRole("group", { name: "Which ones" })).toHaveCount(0)
  await page.getByRole("checkbox", { name: "Select all rows" }).click()
  const some = bar(page).getByRole("button", { name: "5 on this page" }), all = bar(page).getByRole("button", { name: "All 1,284" })
  await expect(some).toHaveAttribute("aria-pressed", "true")
  await all.click()
  await expect(all).toHaveAttribute("aria-pressed", "true")
  await expect(log(page)).toHaveText("all")
  await bar(page).getByRole("button", { name: "Delete" }).click()
  await expect(bar(page).getByText("Delete 1,284 items?")).toBeVisible()
  await bar(page).getByRole("button", { name: "Cancel" }).click()
  await bar(page).getByRole("button", { name: "Export" }).click()
  await expect(log(page)).toHaveText("all, export all")
  // One row less, and it is only the others on this page.
  await expect(all).toBeVisible()
  await cell(page, "b", "#check").click()
  await expect(log(page)).toHaveText("all, export all, page")
  await expect(page.locator("[aria-selected=true]")).toHaveCount(4)
  await expect(page.getByRole("toolbar").getByText("4 selected")).toBeVisible()
})

test("what is asked about is what is done: a row that is let go while the question is open stays", async ({ page }) => {
  await open(page, working)
  for (const key of ["a", "b", "c"]) await cell(page, key, "#check").click()
  await bar(page).getByRole("button", { name: "Delete" }).click()
  await expect(bar(page).getByText("Delete 3 items?")).toBeVisible()
  await cell(page, "c", "#check").click()
  await expect(bar(page).getByText("Delete 2 items?")).toBeVisible()
  await page.waitForTimeout(400)
  await bar(page).getByRole("button", { name: "Delete", exact: true }).click()
  await expect.poll(() => names(page)).toBe("cde")
  await expect(log(page)).toHaveText("delete a,b")
})

test("heading, rows and the line below have one height, in both densities", async ({ page }) => {
  for (const [demo, tall] of [["page", 40], ["compact", 32]] as const) {
    await open(page, { c: "data-grid", demo })
    const heights = await page.locator("[data-slot=data-grid]").evaluate((grid) => [grid.querySelector("thead tr")!, grid.querySelector("tr[data-key]")!, grid.querySelector("[data-slot=selection-bar]")!.parentElement!].map((one) => Math.round(one.getBoundingClientRect().height)))
    expect(heights).toEqual([tall, tall, tall])
  }
})

test("from right to left, the actions of a row are on the left, and the arrow keys agree", async ({ page }) => {
  await open(page, { c: "data-grid", demo: "working-rtl", width: 640, height: 700 })
  const area = (await page.locator("[data-slot=data-grid] .overflow-auto").boundingBox())!, last = (await act(page, "Delete: Apple").boundingBox())!
  expect(last.x - area.x).toBeLessThan(8)
  expect((await act(page, "Edit: Apple").boundingBox())!.x).toBeGreaterThan(last.x)
  await cell(page, "a", "price").click()
  await page.keyboard.press("ArrowLeft")
  await expect(act(page, "Edit: Apple")).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(act(page, "Delete: Apple")).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  await expect(cell(page, "a", "price")).toBeFocused()
})
`;export{e as default};
