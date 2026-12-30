const e=`import type { Locator, Page } from "@playwright/test"
import { expect, expectFocusKept, hammer, open, pressBeforeRedraw, test } from "../../tests/helpers"

const card = (page: Page, name: string) => page.getByRole("group", { name })
/** The buttons are inert for half a second after they appear or move. */
const ready = async (button: Locator) => {
  await expect(button).not.toHaveAttribute("aria-disabled", "true")
  return button
}

test("two quick presses of Enter approve one request only", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "counted" })
  const approve = await ready(card(page, "Run the database migration").getByRole("button", { name: "Approve once" }))
  await approve.focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("heading", { name: "Install a package" })).toBeFocused()
  await page.keyboard.press("Enter")
  await page.waitForTimeout(700)
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("migrate:once")
})

test("clicking Approve five times in a row approves one request only", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "counted" })
  const approve = await ready(card(page, "Run the database migration").getByRole("button", { name: "Approve once" }))
  await hammer(page, approve)
  await expect(page.locator("[data-slot=approval-record]")).toHaveCount(1)
  await page.waitForTimeout(200)
  await expect(page.getByTestId("log")).toHaveText("migrate:once")
})

test("a key that is held down decides once", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "counted" })
  const approve = card(page, "Run the database migration").getByRole("button", { name: "Approve once" })
  // Each further \`down\` is an auto-repeat. The next card is waiting, and must stay untouched.
  await approve.focus()
  await page.keyboard.down("Enter")
  await page.keyboard.down("Enter")
  await page.keyboard.down("Enter")
  await page.keyboard.up("Enter")
  await page.waitForTimeout(150)
  await expect(page.getByTestId("log")).toHaveText("migrate:once")
})

test("the buttons ignore presses just after the card appears, and just after it moves", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "shifting" })
  const approve = card(page, "Run the database migration").getByRole("button", { name: "Approve once" })
  await approve.click({ force: true })
  await page.waitForTimeout(150)
  await expect(page.getByTestId("log")).toHaveText("")
  // It says so. A press that is swallowed in silence looks like a broken button.
  await expect(card(page, "Run the database migration").getByRole("alert")).toContainText("did not count")
  await ready(approve)
  await page.getByRole("button", { name: "Push down" }).click()
  await approve.click({ force: true })
  await page.waitForTimeout(150)
  await expect(page.getByTestId("log")).toHaveText("")
  await (await ready(approve)).click()
  await expect(page.getByTestId("log")).toHaveText("migrate:once")
})

test("the keyboard does not have to wait, also when focusing the button scrolled the page", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 240 })
  await open(page, { c: "approval-card", demo: "shifting" })
  const approve = card(page, "Run the database migration").getByRole("button", { name: "Approve once" })
  await approve.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("migrate:once")
})

test("a card that arrives while you type leaves your cursor where it was", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "arriving" })
  const box = page.getByRole("textbox", { name: "Message" })
  await box.focus()
  await page.keyboard.type("hello there")
  await expect(card(page, "Run the database migration")).toBeVisible()
  await expect(box).toBeFocused()
  await expect(box).toHaveValue("hello there")
  await expect(page.getByRole("status")).toHaveText("Needs your approval: Run the database migration")
})

test("an answer that lands after you moved on does not pull focus back", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "slow" })
  const approve = await ready(card(page, "Run the database migration").getByRole("button", { name: "Approve once" }))
  await approve.click()
  const command = card(page, "Delete the build folder").getByRole("region", { name: "Command" })
  await command.focus()
  await expect(page.locator("[data-slot=approval-record]")).toHaveCount(1)
  await expect(command).toBeFocused()
})

test("a failed answer stays on the card and can be sent again", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "flaky" })
  const first = card(page, "Run the database migration")
  const approve = await ready(first.getByRole("button", { name: "Approve once" }))
  await approve.focus()
  await page.keyboard.press("Enter")
  await expect(first.getByRole("alert")).toHaveText("Your answer did not go through. Try again.")
  await expect(approve).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("[data-slot=approval-record]")).toHaveCount(1)
  await expect(page.getByTestId("log")).toHaveText("migrate:once migrate:once")
})

test("answering moves focus to the next title, and after the last to “nothing is waiting”", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "counted" })
  const answer = async (title: string) => {
    const button = await ready(card(page, title).getByRole("button", { name: "Deny" }))
    await button.focus()
    await page.keyboard.press("Enter")
  }
  await answer("Install a package")
  await expect(page.getByRole("heading", { name: "Delete the build folder" })).toBeFocused()
  await answer("Delete the build folder")
  await expect(page.getByRole("heading", { name: "Run the database migration" })).toBeFocused()
  await answer("Run the database migration")
  await expect(page.getByText("Nothing is waiting for you.")).toBeFocused()
})

test("“always allow” names its scope, and is missing when there is none", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "counted" })
  await expect(card(page, "Install a package").getByRole("button", { name: "Always allow npm install in this project" })).toBeVisible()
  await expect(card(page, "Delete the build folder").getByRole("button", { name: /Always/ })).toHaveCount(0)
})

test("a denial can carry a reason, typed and sent from the keyboard", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "counted" })
  const first = card(page, "Run the database migration")
  await ready(first.getByRole("button", { name: "Deny" }))
  await first.getByRole("button", { name: "Add a reason" }).focus()
  await page.keyboard.press("Enter")
  await expect(first.getByRole("textbox")).toBeFocused()
  await page.keyboard.type("not on staging")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("migrate:deny:not on staging")
  await expect(page.locator("[data-slot=approval-record]")).toContainText("not on staging")
  await expectFocusKept(page)
})

test("a lone card leaves focus on its one-line record", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "single" })
  const approve = await ready(page.getByRole("button", { name: "Approve once" }))
  await approve.focus()
  await page.keyboard.press("Enter")
  await expect(page.locator("[data-slot=approval-record]")).toBeFocused()
})

test("a long command is shown whole and scrolls with the keyboard", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "worst" })
  const command = page.getByRole("region", { name: "Command" }).first()
  await expect(command).toContainText("X-Trace-59: 59")
  await command.focus()
  // One press at a time: WebKit animates a key scroll and drops presses that arrive during it.
  await expect(async () => {
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => command.evaluate((element) => element.scrollTop), { timeout: 500 }).toBeGreaterThan(0)
  }).toPass()
})

test("a press between the answer being accepted and the card changing does not answer twice", async ({ page }) => {
  await open(page, { c: "approval-card", demo: "counted" })
  const approve = await ready(card(page, "Run the database migration").getByRole("button", { name: "Approve once" }))
  await pressBeforeRedraw(approve)
  await approve.click()
  await expect(page.locator("[data-slot=approval-record]")).toHaveCount(1)
  await expect(page.getByTestId("log")).toHaveText("migrate:once")
})
`;export{e as default};
