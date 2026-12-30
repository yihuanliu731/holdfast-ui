const e=`import type { Page } from "@playwright/test"
import { expect, expectFocusKept, open, test } from "../../tests/helpers"

const list = (page: Page) => page.getByRole("region", { name: "Run steps" })
const top = (page: Page) => list(page).evaluate((element) => element.scrollTop)
const inView = (page: Page) =>
  list(page).evaluate((element) => {
    const outer = element.getBoundingClientRect()
    const row = element.querySelector("[aria-current=step]")!.getBoundingClientRect()
    return row.top >= outer.top - 1 && row.bottom <= outer.bottom + 1
  })

test("follows the current step without ever scrolling the page", async ({ page }) => {
  await open(page, { c: "run-timeline", demo: "driven", height: 360 })
  await expect.poll(() => inView(page)).toBe(true)
  const start = await top(page)
  for (let i = 0; i < 6; i++) await page.getByRole("button", { name: "Next step" }).click()
  await expect.poll(() => top(page)).toBeGreaterThan(start)
  // The steps glide there, so give them the time to arrive.
  await expect.poll(() => inView(page)).toBe(true)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test("stays where you scrolled back to, and returns when asked", async ({ page }) => {
  await open(page, { c: "run-timeline", demo: "driven" })
  await list(page).focus()
  await page.keyboard.press("Home")
  const back = page.getByRole("button", { name: "Back to current step" })
  await expect(back).toBeVisible()
  await expect.poll(() => top(page)).toBe(0)
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Next step" }).click()
  expect(await top(page)).toBe(0)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await back.focus()
  await page.keyboard.press("Enter")
  await expect(back).toBeHidden()
  await expect(list(page)).toBeFocused()
  // The list travels there, so it takes a moment.
  await expect.poll(() => inView(page)).toBe(true)
  await expectFocusKept(page)
})

/** Records every text the two live regions ever hold. */
const listen = (page: Page) =>
  page.evaluate(() => {
    const heard: string[] = []
    Object.assign(window, { heard })
    for (const region of document.querySelectorAll("[data-slot=live-region]"))
      new MutationObserver(() => region.textContent && heard.push(\`\${region.getAttribute("aria-live")} \${region.textContent}\`)).observe(region, { childList: true, characterData: true, subtree: true })
  })
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: string[] }).heard)

test("speaks only the last of the changes made within one second", async ({ page }) => {
  await open(page, { c: "run-timeline", demo: "driven" })
  await listen(page)
  await page.getByRole("button", { name: "Burst" }).click()
  await page.waitForTimeout(1300)
  expect(await heard(page)).toEqual(["polite Step 23: check file 23: Skipped"])
})

test("always speaks a failure and a step that needs you, at once", async ({ page }) => {
  await open(page, { c: "run-timeline", demo: "driven" })
  await listen(page)
  await page.getByRole("button", { name: "Trouble" }).click()
  await expect(page.getByRole("alert")).toHaveText("Step 24: check file 24: Failed. Step 25: check file 25: Waiting for you", { timeout: 500 })
})

test("gives every status its own shape and its own word", async ({ page }) => {
  await open(page, { c: "run-timeline", demo: "statuses" })
  const rows = page.getByRole("listitem")
  await expect(rows).toHaveCount(6)
  const shapes = await rows.evaluateAll((all) => all.map((row) => row.querySelector("svg")!.innerHTML))
  expect(new Set(shapes).size).toBe(6)
  for (const [i, word] of ["Done", "Skipped", "Failed", "Waiting for you", "Running", "Queued"].entries()) await expect(rows.nth(i)).toContainText(word)
})

test("a step keeps its height from queued to done", async ({ page }) => {
  await open(page, { c: "run-timeline", demo: "driven" })
  const row = page.getByRole("listitem").nth(15)
  const height = () => row.evaluate((element) => element.getBoundingClientRect().height)
  const queued = await height()
  await page.getByRole("button", { name: "Next step" }).click()
  await expect(row).toHaveAttribute("data-status", "running")
  expect(await height()).toBe(queued)
})

test("pause turns into resume under the same finger, and neither shows without a handler", async ({ page }) => {
  await open(page, { c: "run-timeline", demo: "normal" })
  const pause = page.getByRole("button", { name: "Pause" })
  await pause.focus()
  await page.keyboard.press("Enter")
  const resume = page.getByRole("button", { name: "Resume" })
  await expect(resume).toBeFocused()
  await open(page, { c: "run-timeline", demo: "driven" })
  await expect(page.getByRole("button", { name: /Pause|Resume/ })).toHaveCount(0)
})

test("when the run ends under the pause button, focus moves to the list", async ({ page }) => {
  await open(page, { c: "run-timeline", demo: "playing" })
  await page.getByRole("button", { name: "Pause" }).focus()
  await expect(page.getByRole("button", { name: "Pause" })).toHaveCount(0, { timeout: 6000 })
  await expect(list(page)).toBeFocused()
})
`;export{e as default};
