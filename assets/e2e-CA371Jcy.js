const e=`import type { Page } from "@playwright/test"
import { expect, expectAxeClean, expectFocusKept, hammer, open, test } from "../../tests/helpers"

const change = (page: Page, i: number) => page.locator(\`[data-change="\${i}"]\`)
const log = (page: Page) => page.getByTestId("log")
const here = (page: Page, i: number) => expect(change(page, i)).toHaveAttribute("aria-current", "true")

test("a whole review by keyboard alone, with the merged text at the end", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "one" })
  await page.getByRole("region", { name: "Changes" }).focus()
  await page.keyboard.press("j")
  await here(page, 1)
  await page.keyboard.press("k")
  await here(page, 0)
  await page.keyboard.press("a")
  await expect(change(page, 0)).toHaveAttribute("data-decision", "accepted")
  await here(page, 1)
  await page.keyboard.press("r")
  await here(page, 2)
  await page.getByRole("button", { name: "Accept", exact: true }).focus()
  await page.keyboard.press("Enter")
  await expect(log(page)).toHaveText("0:accepted 1:rejected 2:accepted")
  await expect(page.getByTestId("result")).toHaveText("")
  // Accept is gone now, and the focus has gone on to what takes its place.
  await expect(page.getByRole("button", { name: "Finish review" })).toBeFocused()
  await expectAxeClean(page)
  await page.waitForTimeout(450)
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("result")).toHaveText("2/1 soup,bread,fresh fish,rice,tea,salad,beans,pasta,cake,coffee,mint,water,lemonade")
  await expect(page.getByRole("button", { name: "Finished" })).toBeFocused()
})

test("undo takes the last decision back, returns to it, and keeps the focus", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "one" })
  await page.getByRole("button", { name: "Accept" }).click()
  await page.getByRole("button", { name: "Reject" }).click()
  await here(page, 2)
  await page.getByRole("button", { name: "Undo" }).click()
  await here(page, 1)
  await expect(change(page, 1)).not.toHaveAttribute("data-decision")
  await page.getByRole("button", { name: "Undo" }).click()
  await here(page, 0)
  await expect(log(page)).toHaveText("0:accepted 1:rejected 1:open 0:open")
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0)
  await expectFocusKept(page)
})

test("each click decides one change, and a quick hand does not finish the review by accident", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "one" })
  await hammer(page, page.getByRole("button", { name: "Accept" }), 6)
  await expect(log(page)).toHaveText("0:accepted 1:accepted 2:accepted")
  await expect(page.getByTestId("result")).toHaveText("")
  await page.waitForTimeout(450)
  await hammer(page, page.getByRole("button", { name: "Finish review" }), 3)
  await expect(page.getByTestId("result")).toContainText("3/0")
})

test("what was turned down is gone for keyboard and screen reader too, and still says what it was", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "one" })
  await page.getByRole("button", { name: "Accept" }).click()
  await expect(change(page, 0).getByText("old fish")).toBeHidden()
  await expect(change(page, 0).getByText("fresh fish")).toBeVisible()
  await page.getByRole("button", { name: "Accept", exact: true }).click()
  await expect(change(page, 1).getByText("1 line removed")).toBeVisible()
  await expect(page.getByRole("group", { name: "Change 2 of 3: 1 line removed, 0 added, accepted" })).toBeVisible()
})

test("the single keys can be switched off, and never get in the way of a field", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "silent" })
  await page.getByRole("region", { name: "Changes" }).focus()
  await page.keyboard.press("a")
  await page.keyboard.press("j")
  await expect(log(page)).toHaveText("")
  await here(page, 0)
  await page.keyboard.press("ArrowDown")
  await here(page, 1)
  await open(page, { c: "diff-review", demo: "one" })
  await page.getByTestId("note").pressSequentially("jar")
  await expect(page.getByTestId("note")).toHaveValue("jar")
  await expect(log(page)).toHaveText("")
})

test("the marks at the top lead to any change, by hand and by keyboard, and Escape goes back", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "worst" })
  const map = page.getByRole("slider", { name: "Go to a change" }), box = (await map.locator("..").boundingBox())!, y = box.y + box.height / 2
  await page.mouse.click(box.x + box.width / 2, y)
  await here(page, 29)
  await expect(change(page, 29)).toBeInViewport()
  await page.mouse.move(box.x + box.width / 2, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 2, y, { steps: 4 })
  await here(page, 58)
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await here(page, 29)
  await map.focus()
  await page.keyboard.press("Home")
  await here(page, 0)
  await expect(map).toHaveAttribute("aria-valuetext", "Change 1 of 59, undecided")
})

test("long stretches without changes are folded, and open where they are", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "worst" })
  const fold = page.getByRole("button", { name: "10 lines without changes" }).first()
  await expect(page.getByText("Line 12 of the agreement")).toHaveCount(0)
  await fold.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByText("Line 12 of the agreement")).toBeVisible()
  await expect(fold).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByText("Line 12 of the agreement")).toBeHidden()
})

test("a thousand lines with 59 changes come out exactly as the new text says", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "worst" })
  await page.getByRole("button", { name: "Accept" }).click()
  await page.getByRole("button", { name: "Accept the rest" }).click()
  await page.waitForTimeout(450)
  await page.getByRole("button", { name: "Finish review" }).click()
  await expect(page.getByTestId("result")).toHaveText("Exactly the new text.")
})

test("a page can take hold of it with a ref, and hears about focus and keys without getting in the way", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "held" })
  await page.getByRole("button", { name: "Go to the review" }).click()
  await expect(page.getByRole("region", { name: "Changes" })).toBeFocused()
  await page.keyboard.press("j")
  await here(page, 1)
  await expect(page.getByTestId("said")).toHaveText("focus j")
})

test("in a page that runs from right to left, the marks at the top still lead where the hand is", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "worst" })
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  const map = page.getByRole("slider", { name: "Go to a change" }), box = (await map.locator("..").boundingBox())!, x = box.x + box.width / 6
  await page.mouse.click(x, box.y + box.height / 2)
  await expect(change(page, 9)).toHaveAttribute("aria-current", "true")
  const mark = (await map.locator("..").locator("> span").nth(9).boundingBox())!
  expect(x).toBeGreaterThanOrEqual(mark.x)
  expect(x).toBeLessThanOrEqual(mark.x + mark.width)
  await map.focus()
  await page.keyboard.press("ArrowRight")
  await here(page, 10)
})

test("a long line goes on below, a little further in, and tabs keep their places", async ({ page }) => {
  await open(page, { c: "diff-review", demo: "tabs" })
  // Where the first letter of every line stands, and where the last line of each begins.
  const lines = await page.locator("code").evaluateAll((all) => all.map((code) => {
    const range = document.createRange(), walk = document.createTreeWalker(code, NodeFilter.SHOW_TEXT), text = walk.nextNode()!, first = text.nodeValue!.search(/\\S/)
    range.setStart(text, first)
    range.setEnd(text, first + 1)
    const box = range.getBoundingClientRect()
    range.selectNodeContents(code)
    const rows = [...range.getClientRects()], low = Math.max(...rows.map((row) => row.top))
    return { x: box.left, wrapped: low - box.top > 12, below: Math.min(...rows.filter((row) => low - row.top < 6).map((row) => row.left)) }
  }))
  const [none, one, two] = lines
  expect(one.x - none.x).toBeGreaterThan(20)
  // One browser gives whole pixels here.
  expect(Math.abs(two.x - one.x - (one.x - none.x))).toBeLessThan(2)
  const long = lines.filter((line) => line.wrapped)
  expect(long.length).toBeGreaterThan(0)
  for (const line of long) expect(line.below).toBeGreaterThan(line.x + 6)
})
`;export{e as default};
