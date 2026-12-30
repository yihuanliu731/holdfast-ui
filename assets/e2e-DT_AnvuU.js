const e=`import { expect, hammer, open, test } from "../../tests/helpers"
import type { Page } from "@playwright/test"

const card = (page: Page) => page.locator("[data-slot=session-tide]")
const go = (page: Page) => card(page).getByRole("button", { name: /Continue|Try again|Extend|OK/ })
/** The page's clock can be wound forward, the way a sleeping computer would find it. */
const start = async (page: Page, demo = "watched") => {
  await page.clock.install()
  await open(page, { c: "session-tide", demo })
  // The clock in the card is read after the first picture.
  await page.clock.runFor(50)
}

test("comes up only in the last stretch, without taking the focus, and speaks three times", async ({ page }) => {
  await start(page)
  const notes = page.getByRole("textbox", { name: "Notes" }), said = page.locator("[data-slot=live-region]")
  await notes.focus()
  await expect(card(page)).toHaveCount(0)
  await expect(said).toHaveText("")
  await page.clock.fastForward(45_000)
  await expect(card(page)).toBeVisible()
  await expect(notes).toBeFocused()
  await expect(said).toHaveText("Your session is about to end. 55 seconds left.")
  await page.clock.runFor(5_000)
  await expect(said).toHaveText("Your session is about to end. 55 seconds left.")
  await page.clock.fastForward(41_000)
  await expect(said).toContainText("9 seconds left.")
  await expect(card(page).getByText("Last seconds").first()).toBeVisible()
})

test("by keyboard: Continue renews, says until when, and gives the focus back as it goes", async ({ page }) => {
  await start(page)
  const notes = page.getByRole("textbox", { name: "Notes" })
  await page.clock.fastForward(45_000)
  await notes.focus()
  for (let i = 0; i < 6 && !(await go(page).evaluate((e) => e === document.activeElement).catch(() => false)); i++) await page.keyboard.press("Tab")
  await expect(go(page)).toBeFocused()
  const before = await page.evaluate(() => document.activeElement!.textContent)
  expect(before).toBe("Continue")
  await page.keyboard.press("Enter")
  await page.clock.runFor(600)
  await expect(card(page).getByText(/Extended to \\d\\d:\\d\\d/)).toBeVisible()
  await expect(card(page).getByRole("button", { name: "Extended" })).toBeFocused()
  await page.clock.runFor(3_000)
  await expect(card(page)).toHaveCount(0)
  await expect(page.locator("body")).not.toBeFocused()
  await expect(page.getByTestId("ends")).toHaveText("0")
})

test("pressing again and again renews once", async ({ page }) => {
  await start(page, "quiet")
  await hammer(page, go(page))
  await page.clock.runFor(700)
  await expect(page.getByTestId("calls")).toHaveText("1")
  // Nothing moved the end, so nothing is claimed.
  await expect(card(page).getByRole("button", { name: "Continue" })).toBeVisible()
  await expect(card(page).getByText(/Extended/)).toHaveCount(0)
})

test("a refusal stays on the card with its reason, the time runs on, and it can be tried again", async ({ page }) => {
  await start(page, "fail")
  await go(page).click()
  await page.clock.runFor(700)
  await expect(card(page).getByRole("alert")).toHaveText("Not extended. The server did not answer.")
  const time = card(page).getByRole("timer"), was = await time.textContent()
  await page.clock.runFor(2_000)
  await expect(time).not.toHaveText(was!)
  await card(page).getByRole("button", { name: "Try again" }).click()
  await page.clock.runFor(700)
  await expect(card(page).getByText(/Extended to/)).toBeVisible()
})

test("ends once, says so, and OK puts it away", async ({ page }) => {
  await start(page)
  await page.clock.fastForward(101_000)
  await expect(card(page).getByRole("heading")).toHaveText("Time is up")
  await page.clock.runFor(5_000)
  await expect(page.getByTestId("ends")).toHaveText("1")
  await card(page).getByRole("button", { name: "OK" }).click()
  await page.clock.runFor(500)
  await expect(card(page)).toHaveCount(0)
  await expect(page.getByTestId("ends")).toHaveText("1")
  await expect(page.getByTestId("calls")).toHaveText("0")
})

test("goes out when the end is moved from outside, and comes back in its time", async ({ page }) => {
  await start(page)
  await page.clock.fastForward(45_000)
  await expect(card(page)).toBeVisible()
  await page.getByRole("button", { name: "Renewed in another tab" }).click()
  await expect(card(page).getByText(/Extended to/)).toBeVisible()
  await page.clock.runFor(3_000)
  await expect(card(page)).toHaveCount(0)
  await page.clock.fastForward(545_000)
  await expect(card(page).getByRole("timer")).toHaveText(/^0:\\d\\d$/)
})

test("after a long sleep the number is right at once, and the second button works", async ({ page }) => {
  await start(page)
  await page.clock.fastForward(87_000)
  await expect(card(page).getByRole("timer")).toContainText(/0:1[23]/)
  await card(page).getByRole("button", { name: "Leave" }).click()
  await expect(page.getByTestId("left")).toHaveText("1")
})

test("on a right-to-left page the buttons change sides and the time still reads from the left", async ({ page }) => {
  await start(page, "quiet")
  const places = async () => [(await go(page).boundingBox())!.x, (await card(page).getByRole("button", { name: "Leave" }).boundingBox())!.x]
  const [mainLtr, leaveLtr] = await places()
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  const [mainRtl, leaveRtl] = await places()
  expect(mainLtr!).toBeGreaterThan(leaveLtr!)
  expect(mainRtl!).toBeLessThan(leaveRtl!)
  await expect(card(page).getByRole("timer").locator("[dir=ltr]")).toHaveText(/\\d:\\d\\d/)
})
`;export{e as default};
