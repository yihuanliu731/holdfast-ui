const e=`import { expect, hammer, open, settled, test } from "../../tests/helpers"

const c = "page-settings"

test("saves each group on its own", async ({ page }) => {
  await open(page, { c })
  const region = page.getByRole("form", { name: "Region" })
  const email = page.getByRole("form", { name: "Email" })
  await email.getByRole("checkbox", { name: "Weekly digest" }).click()
  await region.getByRole("combobox", { name: "Time zone" }).click()
  await page.getByRole("option", { name: "Asia/Shanghai" }).click()
  await region.getByRole("button", { name: "Save" }).click()
  await expect(region.locator("[data-slot=async-button]")).toHaveAttribute("data-status", "success")
  await expect(region).not.toContainText("Unsaved changes")
  await expect(email).toContainText("Unsaved changes")
})

test("brings its Save button with the first change, and undo keeps the keyboard in the group", async ({ page }) => {
  await open(page, { c })
  const email = page.getByRole("form", { name: "Email" })
  const save = email.locator("[data-slot=async-button]")
  await expect(save).toBeHidden()
  const digest = email.getByRole("checkbox", { name: "Weekly digest" })
  await digest.focus()
  await page.keyboard.press("Space")
  await expect(digest).not.toBeChecked()
  await expect(save).toBeVisible()
  await email.getByRole("button", { name: "Undo changes" }).focus()
  await page.keyboard.press("Enter")
  await expect(digest).toBeChecked()
  await expect(save).toBeHidden()
  await expect(email).toBeFocused()
})

test("lists its groups, follows the scrolling, and marks the one with something unsaved", async ({ page }) => {
  await open(page, { c, width: 1440, height: 700 })
  const list = page.getByRole("navigation", { name: "Groups of settings" })
  const current = list.locator("[aria-current=true]")
  await expect(current).toHaveText("Workspace")
  await list.getByRole("link", { name: "Builds" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("form", { name: "Builds" })).toBeInViewport()
  await expect(current).toHaveText("Builds")
  await page.mouse.move(800, 400)
  await expect.poll(async () => { await page.mouse.wheel(0, 3000); return current.textContent() }).toBe("Danger zone")
  await page.getByRole("checkbox", { name: "Mentions" }).click()
  await expect(list.getByRole("link", { name: /Email/ })).toContainText("Unsaved changes")
})

test("says when saving fails and saves on the second try", async ({ page }) => {
  await open(page, { c, demo: "failingOnce" })
  const email = page.getByRole("form", { name: "Email" })
  await email.getByRole("checkbox", { name: "Mentions" }).click()
  await settled(page)
  await email.locator("[data-slot=async-button]").scrollIntoViewIfNeeded()
  await hammer(page, email.locator("[data-slot=async-button]"))
  await expect(email.getByRole("alert")).toContainText("were not saved")
  await email.getByRole("button", { name: "Try again" }).click()
  await expect(email.locator("[data-slot=async-button]")).toHaveAttribute("data-status", "success")
  await expect(email.getByRole("alert")).toHaveCount(0)
})

test("asks before leaving with a group unsaved", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("checkbox", { name: "Mentions" }).click()
  await page.getByRole("link", { name: "Runs" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Keep editing" }).click()
  await expect(page.getByRole("alertdialog")).toBeHidden()
  expect(new URL(page.url()).hash).toBe("")
})

test("asks before anything in the danger zone happens", async ({ page }) => {
  await open(page, { c })
  const button = page.locator("[data-slot=danger-action]").getByRole("button", { name: "Clear history" })
  await button.click()
  const dialog = page.getByRole("alertdialog")
  await expect(dialog).toContainText("1,284 logs")
  await page.keyboard.press("Escape")
  await expect(button).toBeFocused()
  await expect(page.getByTestId("done")).toHaveText("")
  await button.click()
  await dialog.getByRole("button", { name: "Clear history" }).click()
  await expect(page.getByTestId("done")).toHaveText("history")
})

test("in a frame, its list scrolls the frame and not the page around it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.route("**/framed.html", (route) => route.fulfill({ contentType: "text/html", body: \`<!doctype html><body style="margin:0;height:4000px"><div style="height:300px"></div><iframe src="/?c=\${c}" style="width:1300px;height:500px"></iframe>\` }))
  await page.goto("/framed.html")
  const inside = page.frameLocator("iframe"), frame = () => page.frames()[1]!
  await inside.getByRole("form").last().waitFor({ state: "attached" })
  await page.evaluate(() => window.scrollTo(0, 120))
  await inside.getByRole("navigation", { name: "Groups of settings" }).getByRole("link", { name: "Billing" }).evaluate((link: HTMLElement) => link.click())
  await expect.poll(() => frame().evaluate(() => window.scrollY)).toBeGreaterThan(200)
  await expect(inside.locator("[aria-current=true]")).toHaveText("Billing")
  await page.waitForTimeout(700)
  expect(await page.evaluate(() => window.scrollY)).toBe(120)
})
`;export{e as default};
