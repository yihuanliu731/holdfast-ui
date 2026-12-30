const e=`import type { Page } from "@playwright/test"
import { expect, open, test } from "../../tests/helpers"

const scene = { c: "code-input", demo: "checked" }
const field = (page: Page) => page.getByRole("textbox", { name: "Verification code" })
const root = (page: Page) => page.locator("[data-slot=code-input]")
const paste = (page: Page, text: string) => field(page).evaluate((node, text) => {
  const data = new DataTransfer()
  data.setData("text/plain", text)
  node.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }))
}, text)

const said = (page: Page) => page.locator("[data-slot=live-region]")

test("checks a full code once, and stays with what was right", async ({ page }) => {
  await open(page, scene)
  await field(page).click()
  await page.keyboard.type("24-68 13")
  await expect(root(page)).toHaveAttribute("data-state", "checking")
  // Whatever is typed on top of it changes nothing.
  await page.keyboard.type("99")
  await expect(root(page)).toHaveAttribute("data-state", "right")
  await expect(said(page)).toHaveText("Verified")
  await expect(field(page)).toHaveValue("246813")
  await expect(field(page)).toBeFocused()
  await expect(page.getByTestId("log")).toHaveText("246813")
})

test("a wrong code is said and cleared, and the cursor waits in the first cell", async ({ page }) => {
  await open(page, scene)
  await field(page).click()
  await page.keyboard.type("111111")
  await expect(root(page)).toHaveAttribute("data-state", "wrong")
  await expect(said(page)).toHaveText("That code is not right. Try again.")
  await expect(field(page)).toHaveValue("")
  await expect(field(page)).toBeFocused()
  // Nobody has to wait for the movement to end.
  await page.keyboard.type("246813")
  await expect(root(page)).toHaveAttribute("data-state", "right")
  await expect(page.getByTestId("log")).toHaveText("111111,246813")
})

test("takes the code out of what is pasted: with spaces, dashes, or a whole message around it", async ({ page }) => {
  for (const text of ["246 813", "246-813", " 246813\\n", "Your code is 246 813. It is good for 5 minutes.", "２４６８１３"]) {
    await open(page, scene)
    await field(page).focus()
    await paste(page, text)
    await expect(page.getByTestId("log")).toHaveText("246813")
  }
})

test("a code filled in by the system counts as typed", async ({ page }) => {
  await open(page, scene)
  await expect(field(page)).toHaveAttribute("autocomplete", "one-time-code")
  await expect(field(page)).toHaveAttribute("inputmode", "numeric")
  await field(page).fill("246813")
  await expect(root(page)).toHaveAttribute("data-state", "right")
})

test("works by keyboard alone: go back to a cell and write over it", async ({ page, browserName }) => {
  await open(page, scene)
  if (browserName === "webkit") await field(page).focus()
  else await page.keyboard.press("Tab")
  await page.keyboard.type("24x913")
  await expect(page.getByTestId("value")).toHaveText("24913")
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowLeft")
  await page.keyboard.type("6")
  await expect(page.getByTestId("value")).toHaveText("24613")
  await page.keyboard.press("End")
  await page.keyboard.press("Backspace")
  await page.keyboard.press("Backspace")
  await expect(page.getByTestId("value")).toHaveText("246")
  await page.keyboard.type("813")
  await expect(root(page)).toHaveAttribute("data-state", "right")
})

test("a click picks the cell that was meant", async ({ page }) => {
  await open(page, scene)
  await field(page).click()
  await page.keyboard.type("21681")
  const box = (await field(page).boundingBox())!
  await page.mouse.click(box.x + box.width * 0.25, box.y + 20)
  await page.keyboard.type("4")
  await expect(page.getByTestId("value")).toHaveText("24681")
})

test("a new code can be asked for after the wait, once, and the cursor goes back to the cells", async ({ page }) => {
  await open(page, { c: "code-input", demo: "resend" })
  const button = page.getByRole("button")
  await field(page).click()
  await page.keyboard.type("12")
  await expect(button).toHaveText(/New code in \\d s/)
  const press = () => button.evaluate((node: HTMLButtonElement) => { node.click(); node.click() })
  await press()
  await expect(page.getByTestId("sent")).toHaveText("0")
  await expect(button).toHaveText("Send a new code")
  await press()
  await expect(page.getByTestId("sent")).toHaveText("1")
  await expect(said(page)).toHaveText("A new code is on its way.")
  await expect(page.getByTestId("value")).toHaveText("")
  await expect(field(page)).toBeFocused()
})

test("while it is disabled, no new code can be asked for either", async ({ page }) => {
  await open(page, { c: "code-input", demo: "worst" })
  await expect(field(page).last()).toBeDisabled()
  await expect(page.getByRole("button").last()).toBeDisabled()
})

test("letters are taken as capitals", async ({ page }) => {
  await open(page, { c: "code-input", demo: "letters" })
  await field(page).click()
  await page.keyboard.type("k7-mé2p")
  await expect(field(page)).toHaveValue("K7M2P")
})

test("finds the code in a message with dates, phone numbers and order numbers around it", async ({ page }) => {
  for (const text of [
    "2026-12-24 您的验证码是 482913",
    "【海港】订单 100234 的验证码为：482913，5分钟内有效，退订回复 100086",
    "482913 is your Harbor code. Order 555123 is on its way.",
    "G-482913 is your code",
    "Your code: 482-913. Sent at 10:24:31 on 24/12/2026",
    "尾号13800138000，验证码４８２９１３。",
  ]) {
    await open(page, scene)
    await field(page).focus()
    await paste(page, text)
    await expect(page.getByTestId("log"), text).toHaveText("482913")
  }
})

test("takes nothing out of a date, a phone number, or a longer number", async ({ page }) => {
  await open(page, scene)
  await field(page).focus()
  for (const text of ["2026-12-24", "2026-12", "13800138000", "+1 415-482-9131", "10:24:31", "Order 4829131", "482913 482914", "138 4829 1300", "48291.3"]) {
    await paste(page, text)
    await expect(page.getByTestId("value"), text).toHaveText("")
  }
  // Half a code is a start.
  await paste(page, "482")
  await expect(page.getByTestId("value")).toHaveText("482")
  await expect(page.getByTestId("log")).toHaveText("")
})

test("a new code that arrives after the old one was right takes nothing back", async ({ page }) => {
  await open(page, { c: "code-input", demo: "late" })
  await page.getByRole("button", { name: "Send a new code" }).click()
  await field(page).focus()
  await page.keyboard.type("246813")
  await expect(root(page)).toHaveAttribute("data-state", "right")
  await expect(page.getByTestId("sent")).toHaveText("0")
  await expect(page.getByTestId("sent")).toHaveText("1")
  await page.waitForTimeout(100)
  await expect(root(page)).toHaveAttribute("data-state", "right")
  await expect(field(page)).toHaveValue("246813")
})

test("a code the page does not take is not checked", async ({ page }) => {
  await open(page, { c: "code-input", demo: "refused" })
  await field(page).focus()
  await page.keyboard.type("246819")
  await expect(field(page)).toHaveValue("24681")
  await expect(page.getByTestId("log")).toHaveText("")
  await page.keyboard.type("3")
  await expect(page.getByTestId("log")).toHaveText("246813")
})

test("has a name of its own, or takes it from a form row, with the hint and the error", async ({ page }) => {
  await open(page, { c: "code-input", demo: "form" })
  await page.getByText("Code from the letter").click()
  const letter = page.getByRole("textbox", { name: "Code from the letter" })
  await expect(letter).toBeFocused()
  await expect(letter).toHaveAttribute("aria-invalid", "true")
  await expect(letter).toHaveAttribute("aria-required", "true")
  await expect(letter).toHaveAccessibleDescription("It is on the last page. Fill in all four.")
  await expect(page.getByRole("textbox", { name: "Invite code" })).toHaveCount(1)
  await expect(page.getByRole("textbox", { name: "Gift code" })).toHaveCount(1)
})
`;export{e as default};
