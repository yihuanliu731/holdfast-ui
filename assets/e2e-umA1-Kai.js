const e=`import type { Page } from "@playwright/test"

import type { PagerProps } from "./component"
import { expect, expectFocusKept, hammer, open, test } from "../../tests/helpers"

// The two kinds cannot be mixed. \`tsc\` fails if one of these lines starts to compile.
const done = () => {}
// @ts-expect-error page numbers and "load more" together
export const mixed: PagerProps = { page: 1, pageCount: 2, onPageChange: done, hasMore: true, loaded: 1, onLoadMore: done }
// @ts-expect-error neither a page count nor a total
export const endless: PagerProps = { page: 1, onPageChange: done }
// @ts-expect-error size choices nobody can act on
export const deaf: PagerProps = { page: 1, total: 9, pageSize: 3, onPageChange: done, pageSizeOptions: [3] }

const nav = (page: Page) => page.getByRole("navigation", { name: "Pagination" })
const button = (page: Page, name: string) => nav(page).getByRole("button", { name, exact: true })

test("turns one page however often it is pressed while busy", async ({ page }) => {
  await open(page, { c: "pager", demo: "normal" })
  await hammer(page, button(page, "Next"))
  await expect(page.getByTestId("page")).toHaveText("2")
  await expect(page.getByTestId("turns")).toHaveText("1")
})

test("keeps focus in the pager, even when the pressed number is gone", async ({ page }) => {
  await open(page, { c: "pager", demo: "normal" })
  await button(page, "Page 5").focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("page")).toHaveText("5")
  await expect(button(page, "Page 5")).toBeFocused()
  // From page 5 the window no longer holds 3, so focus a number that will be dropped.
  await button(page, "Page 12").focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("page")).toHaveText("12")
  await button(page, "Page 8").focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("page")).toHaveText("8")
  await expectFocusKept(page)
  await expect(button(page, "Page 8")).toBeFocused()
})

test("moves focus to the current page when the focused number is removed", async ({ page }) => {
  await open(page, { c: "pager", demo: "normal" })
  // Press "Page 12" without moving focus off "Page 2", which the new window drops.
  await button(page, "Page 2").focus()
  await button(page, "Page 12").dispatchEvent("click")
  await expect(page.getByTestId("page")).toHaveText("12")
  await expect(button(page, "Page 2")).toHaveCount(0)
  await expect(button(page, "Page 12")).toBeFocused()
})

test("keeps the same width on every page", async ({ page }) => {
  await open(page, { c: "pager", demo: "normal" })
  const list = nav(page).getByRole("list")
  await page.evaluate(() => document.fonts.ready)
  const widths = new Set<number>()
  for (const name of ["Page 1", "Page 4", "Page 5", "Page 6", "Page 12"]) {
    await button(page, name).click()
    await expect(button(page, name)).toHaveAttribute("aria-current", "page")
    widths.add(Math.round((await list.boundingBox())!.width))
  }
  expect([...widths]).toHaveLength(1)
})

test("marks the ends as unavailable without dropping focus", async ({ page }) => {
  await open(page, { c: "pager", demo: "normal" })
  const previous = button(page, "Previous")
  await expect(previous).toHaveAttribute("aria-disabled", "true")
  await previous.focus()
  await page.keyboard.press("Enter")
  await expect(previous).toBeFocused()
  await expect(page.getByTestId("turns")).toHaveText("0")
})

test("becomes previous, position and next in a narrow space", async ({ page }) => {
  await open(page, { c: "pager", demo: "normal", width: 390 })
  await expect(button(page, "Page 2")).toHaveCount(0)
  await expect(nav(page).getByText("1 / 12")).toBeVisible()
  await button(page, "Next").focus()
  await page.keyboard.press("Enter")
  await expect(nav(page).getByText("2 / 12")).toBeVisible()
  await expect(button(page, "Next")).toBeFocused()
})

test("changes the page size from the keyboard and goes back to page one", async ({ page }) => {
  await open(page, { c: "pager", demo: "normal" })
  await button(page, "Next").click()
  await expect(page.getByTestId("page")).toHaveText("2")
  const select = nav(page).getByRole("combobox", { name: "Per page" })
  await select.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option", { name: "20" })).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("option", { name: "50" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(select).toContainText("50")
  await expect(page.getByTestId("page")).toHaveText("1")
  await expect(button(page, "Page 5")).toBeVisible()
  await expect(button(page, "Page 6")).toHaveCount(0)
})

test("says a page failed, and the retry goes to the page that was asked for", async ({ page }) => {
  await open(page, { c: "pager", demo: "failing" })
  await button(page, "Page 3").click()
  await expect(nav(page).getByRole("status")).toHaveText("Couldn’t load that page.")
  await button(page, "Try again").focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("page")).toHaveText("3")
  await expect(button(page, "Try again")).toHaveCount(0)
  await expect.poll(() => nav(page).evaluate((e) => e.contains(document.activeElement))).toBe(true)
})

test("loads more once per press, only while there is more, and keeps focus at the end", async ({ page }) => {
  await open(page, { c: "pager", demo: "more" })
  const items = page.getByRole("listitem")
  const load = nav(page).getByRole("button")
  await hammer(page, load)
  await expect(items).toHaveCount(20)
  await expect(page.getByTestId("asks")).toHaveText("1")
  for (const count of [30, 40, 45]) {
    await load.focus()
    await page.keyboard.press("Enter")
    await expect(items).toHaveCount(count)
  }
  await expect(load).toHaveCount(0)
  await expect(nav(page)).toContainText("That’s all 45")
  await expect(nav(page)).toBeFocused()
})

test("keeps trying as often as it is asked, also when the page never says it is busy", async ({ page }) => {
  await open(page, { c: "pager", demo: "stubborn" })
  for (const n of ["1", "2", "3"]) {
    await nav(page).getByRole("button").click()
    await expect(page.getByTestId("asks")).toHaveText(n)
    await page.waitForTimeout(600)
  }
})

test("a failed load can be retried with the same button", async ({ page }) => {
  await open(page, { c: "pager", demo: "failing-more" })
  const load = nav(page).getByRole("button")
  await load.focus()
  await page.keyboard.press("Enter")
  await expect(load).toHaveText("Try again")
  await expect(load).toBeFocused()
  await expect(nav(page).getByRole("status")).toHaveText("Couldn’t load more.")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("listitem")).toHaveCount(20)
  await expect(load).toBeFocused()
})

test("loads by itself when scrolled into view, one batch at a time, and keeps the button", async ({ page }) => {
  await open(page, { c: "pager", demo: "auto" })
  const items = page.getByRole("listitem")
  await page.waitForTimeout(500)
  await expect(items).toHaveCount(10)
  await nav(page).scrollIntoViewIfNeeded()
  await expect(items).toHaveCount(20)
  await page.waitForTimeout(500)
  await expect(page.getByTestId("asks")).toHaveText("1")
  await expect(nav(page).getByRole("button", { name: "Load more" })).toBeVisible()
})
`;export{e as default};
