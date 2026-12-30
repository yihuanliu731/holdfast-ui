const e=`import type { Page } from "@playwright/test"
import { expect, hammer, open, test } from "../../tests/helpers"

const scene = { c: "message-actions", demo: "logged" }
const bar = (page: Page) => page.getByRole("toolbar", { name: "Message actions" }).last()
/** The words of the newest answer that lie on a tint, read from where the tint is. */
const tinted = (page: Page) => page.evaluate(() => {
  const box = [...document.querySelectorAll<HTMLElement>("[data-slot=version-text]")].at(-1)!
  const marks = [...box.querySelectorAll("[data-slot=version-marks] > span")].map((mark) => mark.getBoundingClientRect())
  const node = document.createTreeWalker(box.lastElementChild!, NodeFilter.SHOW_TEXT).nextNode() as Text
  const range = document.createRange()
  return [...node.data.matchAll(/\\S+/g)].filter(({ 0: word, index }) => {
    range.setStart(node, index)
    range.setEnd(node, index + word.length)
    const at = range.getClientRects()[0]!
    return marks.some((mark) => at.left + at.width / 2 > mark.left && at.left + at.width / 2 < mark.right && at.top + at.height / 2 > mark.top && at.top + at.height / 2 < mark.bottom)
  }).map((match) => match[0])
})

test("is one Tab stop, and switching versions works by keyboard alone", async ({ page }) => {
  await open(page, scene)
  const copy = bar(page).getByRole("button", { name: "Copy" })
  await copy.focus()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  const previous = bar(page).getByRole("button", { name: "Previous version" })
  await expect(previous).toBeFocused()
  // The focus alone shows what is different on the other side.
  await expect.poll(async () => (await tinted(page)).length).toBeGreaterThan(3)
  await page.keyboard.press("Enter")
  await expect(bar(page).getByText("Version 1 of 2")).toBeAttached()
  await expect(previous).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(page.locator("[data-slot=message-actions]").last().locator(":focus")).toHaveCount(0)
})

test("tints only the words that differ, and lets the tint on new words drain away", async ({ page }) => {
  await open(page, scene)
  const marks = page.locator("[data-slot=version-marks] > span")
  await expect(marks).toHaveCount(0)
  await bar(page).getByRole("button", { name: "Previous version" }).hover()
  await expect.poll(() => tinted(page)).toContain("whole")
  const words = await tinted(page)
  expect(words).not.toContain("Existing")
  expect(words).not.toContain("Version")
  await page.mouse.move(0, 0)
  await expect(marks).toHaveCount(0)
  await bar(page).getByRole("button", { name: "Previous version" }).click()
  await expect.poll(() => tinted(page)).toContain("adds")
  await expect(marks).toHaveCount(0, { timeout: 2500 })
})

test("sends the vote first and the reason after it, and takes the vote back on a second press", async ({ page }) => {
  await open(page, scene)
  const bad = bar(page).getByRole("button", { name: "Bad answer" })
  await bad.focus()
  await page.keyboard.press("Enter")
  const why = page.getByRole("group", { name: "What was wrong?" })
  await expect(why.getByRole("button", { name: "Not correct" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(why).toHaveCount(0)
  await expect(bad).toBeFocused()
  await expect(bad).toHaveAttribute("aria-pressed", "true")
  await page.keyboard.press("Enter")
  await expect(bad).toHaveAttribute("aria-pressed", "false")
  await page.keyboard.press("Enter")
  await why.getByRole("textbox", { name: "Something else" }).fill("wrong year")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("down none down down:wrong year")
  await expect(page.getByText("Thanks, noted").first()).toBeVisible()
  await expect(bad).toBeFocused()
})

test("a rating that does not arrive is taken off again, and says so", async ({ page }) => {
  await open(page, { c: "message-actions", demo: "flaky" })
  const good = bar(page).getByRole("button", { name: "Good answer" })
  await good.click()
  await expect(page.locator("[data-slot=live-region]").last()).toHaveText("Your rating did not go through")
  await expect(good).toHaveAttribute("aria-pressed", "false")
})

test("five quick presses ask for one new answer, which becomes the version shown", async ({ page }) => {
  await open(page, { c: "message-actions", demo: "slow" })
  await hammer(page, bar(page).getByRole("button", { name: "Write it again" }))
  await expect(bar(page).getByText("Version 3 of 3")).toBeAttached()
  await expect(page.getByTestId("log")).toHaveText("regenerate")
})

test("copies the version that is shown, and says when it could not", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text: string) => { const w = window as unknown as { copied?: string; refuse?: boolean }; if (w.refuse) throw new Error("no"); w.copied = text } } }))
  await open(page, scene)
  await bar(page).getByRole("button", { name: "Previous version" }).click()
  await bar(page).getByRole("button", { name: "Copy" }).click()
  await expect(bar(page).getByRole("button", { name: "Copied" })).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toMatch(/^Version 2\\.4 adds shared workspaces/)
  await expect(bar(page).getByRole("button", { name: "Copy" })).toBeVisible()
  await page.evaluate(() => { (window as unknown as { refuse: boolean }).refuse = true })
  await bar(page).getByRole("button", { name: "Copy" }).click()
  await expect(bar(page).getByRole("button", { name: "Could not copy" })).toBeVisible()
})

test("the bar of an older answer steps back until that answer is pointed at or has the focus", async ({ page }) => {
  await open(page, scene)
  const old = page.locator("[data-slot=message-actions][data-past]")
  await expect(old).toHaveCSS("opacity", "0.6")
  await page.getByText("The release notes are in the shared folder").hover()
  await expect(old).toHaveCSS("opacity", "1")
  await page.mouse.move(0, 0)
  await expect(old).toHaveCSS("opacity", "0.6")
  await old.getByRole("button", { name: "Copy" }).focus()
  await expect(old).toHaveCSS("opacity", "1")
})

test("on a right-to-left page the arrow keys follow what is seen", async ({ page }) => {
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { document.documentElement.dir = "rtl" }))
  await open(page, scene)
  const copy = bar(page).getByRole("button", { name: "Copy" }), next = bar(page).getByRole("button", { name: "Write it again" })
  expect((await copy.boundingBox())!.x).toBeGreaterThan((await next.boundingBox())!.x)
  await copy.focus()
  await page.keyboard.press("ArrowLeft")
  await expect(next).toBeFocused()
})
`;export{e as default};
