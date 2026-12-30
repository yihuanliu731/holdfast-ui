const e=`import { expect, hammer, open, settled, test } from "../../tests/helpers"

const scene = { c: "change-log", demo: "one", width: 700, height: 700 }
type Page = import("@playwright/test").Page
const row = (page: Page, id: string) => page.locator(\`[data-row=\${id}]\`)
const marks = (page: Page) => page.locator("[data-row]").evaluateAll((all) => all.map((e) => \`\${e.getAttribute("data-row")}:\${e.getAttribute("data-mark") ?? ""}\`).filter((m) => !m.endsWith(":") && !m.endsWith(":rest")))

test("pointing at Undo marks what would go with it and why the rest stays, and moving away restores it", async ({ page }) => {
  await open(page, scene)
  await row(page, "price").hover()
  await page.locator("[data-undo=price]").hover()
  expect(await marks(page)).toEqual(["mail:stuck", "page:will", "deals:will", "price:will"])
  await expect(row(page, "mail")).toContainText("An email that has arrived cannot be called back")
  await expect(page.locator("[data-status]")).toHaveText("Will undo 3, 1 can't be undone")
  await page.mouse.move(5, 5)
  expect(await marks(page)).toEqual([])
  await expect(page.locator("[data-status]")).toHaveText("7 changes")
  await expect(page.getByTestId("log")).toHaveText("")
})

test("undoes the newest first, once each, however fast it is pressed, and old and new change places", async ({ page }) => {
  await open(page, scene)
  await row(page, "price").hover()
  await hammer(page, page.locator("[data-undo=price]"), 4)
  await expect(page.locator("[data-status]")).toHaveText("Undid 3 changes")
  await expect(page.getByTestId("log")).toHaveText("page,deals,price")
  await expect(row(page, "price")).toContainText(/\\$34 per month.*\\$29 per month/)
  await expect(row(page, "price")).toContainText("Undone")
  await expect(row(page, "mail")).not.toContainText("Undone")
  await expect(row(page, "coupon")).not.toContainText("Undone")
})

test("a failure stops at its row and says why, keeps what was undone, and goes on when tried again", async ({ page }) => {
  await open(page, { ...scene, demo: "fail" })
  await row(page, "price").hover()
  await page.locator("[data-undo=price]").click()
  await expect(row(page, "deals")).toContainText("The billing system did not answer.")
  await expect(row(page, "page")).toContainText("Undone")
  await expect(row(page, "price")).not.toContainText("Undone")
  await expect(page.getByTestId("log")).toHaveText("page,deals")
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.locator("[data-status]")).toHaveText("Undid 2 changes")
  await expect(page.getByTestId("log")).toHaveText("page,deals,deals,price")
})

test("by keyboard alone: a focused Undo shows the plan, and the focus moves on when its button is gone", async ({ page }) => {
  await open(page, scene)
  await page.locator("[data-undo=coupon]").focus()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Tab")
  await expect(page.locator("[data-status]")).toHaveText("Will undo 1")
  await page.keyboard.press("Enter")
  await expect(row(page, "coupon")).toContainText("Undone")
  await expect(page.locator("[data-undo=price]")).toBeFocused()
  await expect(page.getByTestId("log")).toHaveText("coupon")
})

test("by keyboard alone: the line goes back in time, Escape puts it away, Enter undoes what lies above it", async ({ page }) => {
  await open(page, scene)
  const back = page.getByRole("button", { name: "Back to a moment" })
  await back.focus()
  await page.keyboard.press("Enter")
  const line = page.getByRole("slider", { name: "How far back" })
  await expect(line).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(line).toHaveAttribute("aria-valuetext", "Back to 14:04, 3 newer changes")
  expect(await marks(page)).toEqual(["mail:stuck", "page:will", "deals:will"])
  await page.keyboard.press("Escape")
  await expect(line).toHaveCount(0)
  await expect(back).toBeFocused()
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("page,deals")
  await expect(back).toBeFocused()
})

test("the line can be dragged between rows, and Escape during the drag puts it back", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Back to a moment" }).click()
  const line = page.getByRole("slider", { name: "How far back" })
  await expect(line).toHaveAttribute("aria-valuenow", "2")
  await settled(page)
  const handle = (await line.boundingBox())!, below = (await row(page, "coupon").boundingBox())!
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2)
  await page.mouse.down()
  await page.mouse.move(handle.x + handle.width / 2, below.y + below.height - 4, { steps: 8 })
  await expect(line).toHaveAttribute("aria-valuenow", "4")
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(line).toHaveAttribute("aria-valuenow", "2")
  await expect(page.getByTestId("log")).toHaveText("")
})

test("no row changes its height, whatever happens to it", async ({ page }) => {
  await open(page, scene)
  const heights = () => page.locator("[data-row]").evaluateAll((all) => all.map((e) => (e as HTMLElement).offsetHeight))
  const before = await heights()
  await row(page, "price").hover()
  await page.locator("[data-undo=price]").hover()
  expect(await heights()).toEqual(before)
  await page.locator("[data-undo=price]").click()
  await expect(page.locator("[data-status]")).toHaveText("Undid 3 changes")
  expect(await heights()).toEqual(before)
})

test("on a page that runs from right to left, old leads to new that way too, and they change places when undone", async ({ page }) => {
  await open(page, { ...scene, demo: "rtl" })
  const x = async (which: "old" | "new") => (await row(page, "price").locator(\`[data-value=\${which}]\`).boundingBox())!.x
  expect(await x("old")).toBeGreaterThan(await x("new"))
  await row(page, "price").hover()
  await page.locator("[data-undo=price]").click()
  await expect(page.locator("[data-status]")).toHaveText("Undid 3 changes")
  await settled(page)
  expect(await x("new")).toBeGreaterThan(await x("old"))
})

test.describe("under a finger", () => {
  test.use({ hasTouch: true })
  test("the first tap shows what else would go, and only the second step undoes it", async ({ page }) => {
    await open(page, { ...scene, width: 390, height: 844 })
    await page.locator("[data-undo=price]").tap()
    await expect(page.locator("[data-status]")).toHaveText("Will undo 3, 1 can't be undone")
    await expect(page.getByTestId("log")).toHaveText("")
    await page.getByRole("button", { name: "Undo 3" }).tap()
    await expect(page.getByTestId("log")).toHaveText("page,deals,price")
  })
})
`;export{e as default};
