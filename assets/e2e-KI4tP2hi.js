const a=`import type { Page } from "@playwright/test"

import { expect, expectFocusKept, hammer, open, test } from "../../tests/helpers"

type Calls = { __calls: { resolve: (v: string[]) => void; reject: (e?: Error) => void }[] }

async function manual(page: Page) {
  // Stopped before the page opens: on a slow machine opening it alone takes longer than 400 ms.
  await page.clock.install({ time: 0 })
  await page.clock.pauseAt(1000)
  await open(page, { c: "data-view", demo: "manual" })
  await page.waitForFunction(() => (window as unknown as Calls).__calls?.length > 0)
  const count = () => page.evaluate(() => (window as unknown as Calls).__calls.length)
  return {
    count,
    /** Ends the newest request, or the one at \`index\`. */
    answer: (names: string[], index = -1) => page.evaluate(([v, i]) => (window as unknown as Calls).__calls.at(i)!.resolve(v), [names, index] as const),
    fail: () => page.evaluate(() => (window as unknown as Calls).__calls.at(-1)!.reject(new Error("down"))),
    failWithoutReason: () => page.evaluate(() => (window as unknown as Calls).__calls.at(-1)!.reject()),
  }
}

const region = (page: Page) => page.getByRole("group", { name: "Results" })
const spokenText = (page: Page) => region(page).getByRole("status")
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true })

test("a failure without a reason is still a failure, and old rows are marked as old", async ({ page }) => {
  const calls = await manual(page)
  await calls.answer(["Ada"])
  await expect(region(page).getByText("Ada")).toBeVisible()
  await button(page, "Reload").click()
  await calls.failWithoutReason()
  await expect(region(page).locator('[data-slot="data-view-notice"]')).toBeVisible()
  await expect(region(page).getByText("Ada")).toBeVisible()
})

test("shows no placeholder for 400 ms, and says what it waits for after 3 s", async ({ page }) => {
  await manual(page)
  const placeholder = page.locator('[data-slot="data-view-loading"]')
  await page.clock.runFor(300)
  await expect(placeholder).toHaveCount(0)
  await page.clock.runFor(200)
  await expect(placeholder).toBeVisible()
  await expect(placeholder.getByText("taking longer")).toHaveCount(0)
  await page.clock.runFor(2700)
  await expect(placeholder.getByText("taking longer")).toBeVisible()
  await expect(spokenText(page)).toHaveText("Still loading. This is taking longer than usual.")
})

test("a slow old answer that arrives late never overwrites the newer one", async ({ page }) => {
  const api = await manual(page)
  await api.answer(["start"])
  await button(page, "Search a").click()
  await button(page, "Search b").click()
  await expect.poll(api.count).toBe(3)
  await api.answer(["result for b"])
  await api.answer(["result for a"], 1)
  await expect(page.getByRole("listitem")).toHaveText(["result for b"])
})

test("keeps the old data through a refresh and a failure, with one notice", async ({ page }) => {
  const api = await manual(page)
  await api.answer(["Ada"])
  await button(page, "Reload").click()
  await expect(page.locator('[data-slot="data-view-refreshing"]')).toBeVisible()
  await expect(page.getByRole("listitem")).toHaveText(["Ada"])
  await api.fail()
  await expect(page.locator('[data-slot="data-view-notice"]')).toHaveCount(1)
  await expect(page.getByRole("listitem")).toHaveText(["Ada"])
  await expect(page.locator('[data-slot="data-view-refreshing"]')).toHaveCount(0)
})

test("a second failure in a row reads differently, with the count and the time", async ({ page }) => {
  const api = await manual(page)
  await api.answer(["Ada"])
  await button(page, "Reload").click()
  await api.fail()
  const notice = page.locator('[data-slot="data-view-notice"]')
  await expect(notice).toContainText("Couldn’t refresh")
  await button(page, "Try again").click()
  await api.fail()
  await expect(notice).toContainText(/attempt 2 failed at \\d+:\\d\\d:\\d\\d/)
  await expect(spokenText(page)).toContainText("attempt 2")
})

test("a retry that succeeds removes the notice, says so, and keeps the focus", async ({ page }) => {
  const api = await manual(page)
  await api.answer(["Ada"])
  await button(page, "Reload").click()
  await api.fail()
  const retry = page.locator('[data-slot="data-view-notice"] button')
  await retry.focus()
  await hammer(page, retry)
  expect(await api.count()).toBe(3)
  await expect(retry).toHaveAccessibleName("Trying again…")
  await expect(retry).toBeFocused()
  await api.answer(["Bruno"])
  await expect(page.locator('[data-slot="data-view-notice"]')).toHaveCount(0)
  await expect(page.getByRole("listitem")).toHaveText(["Bruno"])
  await expect(spokenText(page)).toHaveText("Up to date again")
  await expect(region(page)).toBeFocused()
  await expectFocusKept(page)
})

test("a first load that failed can be retried without going back to a blank", async ({ page }) => {
  const api = await manual(page)
  await api.fail()
  await expect(page.locator('[data-slot="data-view-error"]')).toContainText("Couldn’t load this.")
  await button(page, "Try again").focus()
  await page.keyboard.press("Enter")
  await expect(button(page, "Trying again…")).toBeFocused()
  await api.answer(["Ada"])
  await expect(page.getByRole("listitem")).toHaveText(["Ada"])
  await expect(region(page)).toBeFocused()
})

test("tells nothing-yet apart from nothing-matches, and offers to clear the filters", async ({ page }) => {
  const api = await manual(page)
  await api.answer([])
  await expect(page.getByText("Nothing here yet").first()).toBeVisible()
  await expect(button(page, "Clear filters")).toHaveCount(0)
  await button(page, "Search a").click()
  await api.answer([])
  await expect(page.locator('[data-slot="data-view-empty"]')).toContainText("Nothing matches these filters")
  await button(page, "Clear filters").focus()
  await page.keyboard.press("Enter")
  // Until the unfiltered answer arrives, it must not claim there is nothing at all.
  await expect(page.locator('[data-slot="data-view-empty"]')).toContainText("Nothing matches these filters")
  await api.answer(["Ada"])
  await expect(page.getByRole("listitem")).toHaveText(["Ada"])
  await expect(region(page)).toBeFocused()
})

test("background polling shows nothing, whether it succeeds or fails", async ({ page }) => {
  const api = await manual(page)
  await api.answer(["Ada"])
  await button(page, "Poll").click()
  await expect.poll(api.count).toBe(2)
  await expect(page.locator('[data-slot="data-view-refreshing"]')).toHaveCount(0)
  await hammer(page, button(page, "Poll"))
  expect(await api.count()).toBe(2)
  await api.fail()
  await button(page, "Poll").click()
  await expect(page.locator('[data-slot="data-view-notice"]')).toHaveCount(0)
  await api.answer(["Bruno"])
  await expect(page.getByRole("listitem")).toHaveText(["Bruno"])
  await expect(spokenText(page)).toHaveText("")
})

test("an ordinary refresh is not announced", async ({ page }) => {
  const api = await manual(page)
  await api.answer(["Ada"])
  await expect(page.getByRole("listitem")).toHaveText(["Ada"])
  await button(page, "Reload").click()
  await expect(spokenText(page)).toHaveText("")
  await api.answer(["Bruno"])
  await expect(page.getByRole("listitem")).toHaveText(["Bruno"])
  await expect(spokenText(page)).toHaveText("")
})
`;export{a as default};
