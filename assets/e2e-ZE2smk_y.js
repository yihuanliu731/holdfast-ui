const e=`import { expect, open, test } from "../../tests/helpers"

const terminal = "[data-slot=terminal]"
const driven = { c: "code-block", demo: "driven" }

test("copies the code without the line numbers, which stay put while long lines scroll sideways", async ({ page, context, browserName }) => {
  await open(page, { c: "code-block", demo: "code" })
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"])
  else await page.evaluate(() => { navigator.clipboard.writeText = async (text) => void ((window as unknown as { copied: string }).copied = text) })
  const button = page.getByRole("button", { name: "Copy code" })
  const before = await button.boundingBox()
  await button.focus()
  await page.keyboard.press("Enter")
  await expect(button).toHaveAttribute("data-copied", "true")
  expect(await button.boundingBox()).toEqual(before)
  const copied = browserName === "chromium" ? await page.evaluate(() => navigator.clipboard.readText()) : await page.evaluate(() => (window as unknown as { copied: string }).copied)
  expect(copied.startsWith("const a = 1\\nconst long")).toBe(true)
  expect(copied.endsWith("export default a")).toBe(true)
  const number = page.locator("[data-line='1'] > span")
  const was = await number.boundingBox()
  await page.getByRole("group", { name: "quote.ts" }).evaluate((box) => (box.scrollLeft = 200))
  expect((await number.boundingBox())!.x).toBeCloseTo(was!.x, 0)
  await expect(page.locator("[data-highlighted]")).toHaveAttribute("data-line", "2")
})

test("follows the output, stops when you scroll up, and says how much is new", async ({ page }) => {
  await open(page, driven)
  const output = page.getByRole("group", { name: "Output" })
  await expect(output.getByText("line 30", { exact: true })).toBeInViewport()
  await output.focus()
  await page.keyboard.press("Home")
  await expect(output.getByText("line 1", { exact: true })).toBeInViewport()
  await page.getByRole("button", { name: "Print 50 lines" }).click()
  await expect(output.getByText("line 1", { exact: true })).toBeInViewport()
  await page.getByRole("button", { name: "50 new lines" }).focus()
  await page.keyboard.press("Enter")
  await expect(output.getByText("line 80", { exact: true })).toBeInViewport()
  await expect(output).toBeFocused()
})

test("when it ends, folds the middle of a long output, and opens it from there by keyboard", async ({ page }) => {
  await open(page, driven)
  await page.getByRole("button", { name: "Print 50 lines" }).click()
  await page.getByRole("button", { name: "End", exact: true }).click()
  const fold = page.getByRole("button", { name: "71 lines in between" })
  await expect(fold).toBeVisible()
  await expect(page.locator(terminal)).toContainText("Failed with exit code 1")
  await fold.focus()
  await page.keyboard.press("Enter")
  const output = page.getByRole("group", { name: "Output" })
  await expect(output).toBeFocused()
  await expect(output.getByText("line 1", { exact: true })).toBeInViewport()
  await expect(output.getByText("line 4", { exact: true })).toBeInViewport()
})

test("leaves the output alone at the end if you are reading further up", async ({ page }) => {
  await open(page, driven)
  await page.getByRole("button", { name: "Print 50 lines" }).click()
  await page.getByRole("group", { name: "Output" }).press("Home")
  // The keys scroll smoothly: wait until the reader has arrived up there.
  await expect(page.getByText("line 1", { exact: true })).toBeInViewport()
  await page.getByRole("button", { name: "End", exact: true }).click()
  await expect(page.locator(terminal)).toContainText("Failed with exit code 1")
  await expect(page.getByRole("button", { name: /lines in between/ })).toHaveCount(0)
})

test("jumps to an error line, also one inside the folded middle", async ({ page }) => {
  await open(page, driven)
  await page.getByRole("button", { name: "Print 50 lines" }).click()
  await page.getByRole("button", { name: "End", exact: true }).click()
  await page.getByRole("button", { name: "1 error line" }).press("Enter")
  await expect(page.getByText("error: something broke")).toBeInViewport()
})

test("shows escape sequences and markup as nothing but text, and keeps only the last progress line", async ({ page }) => {
  await open(page, { c: "code-block", demo: "hostile" })
  const output = page.getByRole("group", { name: "Output" })
  await expect(output.locator("[data-n]")).toHaveText(["plain <img src=x onerror=alert(1)>", "red orange done", "downloading 100%", "windows line", "0 errors, 0 failed"])
  await expect(output.locator("img")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "1 error line" })).toBeVisible()
})

test("fifty thousand lines build only what can be seen", async ({ page }) => {
  await open(page, { c: "code-block", demo: "worst" })
  const big = page.locator(terminal).first()
  expect(await big.locator("[data-n]").count()).toBeLessThan(40)
  await big.getByRole("button", { name: "Show all" }).press("Enter")
  expect(await big.locator("[data-n]").count()).toBeLessThan(40)
  await big.getByRole("group", { name: "Output" }).evaluate((box) => (box.scrollTop = 500_000))
  await expect(big.getByText("row 25001  ok")).toBeAttached()
})

test("stopping is asked once, says when it did not work, and code and output stay left to right", async ({ page }) => {
  await open(page, driven)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  const stop = page.getByRole("button", { name: "Stop" })
  await stop.click()
  await page.getByRole("button", { name: "Stopping" }).click({ force: true })
  await expect(page.getByRole("alert").filter({ hasText: "It could not be stopped." })).toBeVisible()
  await expect(page.getByTestId("stops")).toHaveText("1")
  await expect(page.getByRole("group", { name: "Output" })).toHaveCSS("direction", "ltr")
})
`;export{e as default};
