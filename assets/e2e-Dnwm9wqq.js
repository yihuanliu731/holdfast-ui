const e=`import type { Page } from "@playwright/test"

import { expect, expectFocusKept, expectNoOverflow, hammer, movingTime, open, test } from "../../tests/helpers"

const trigger = (page: Page) => page.getByRole("button", { name: "Edit project" })
const dialog = (page: Page) => page.getByRole("dialog")

/** Waits for the arrival animation, then measures. */
async function box(page: Page) {
  await dialog(page).evaluate((node) => Promise.all(node.getAnimations().map((a) => a.finished)))
  return (await dialog(page).boundingBox())!
}

for (const demo of ["normal", "side"]) {
  test(\`keeps what was typed when a \${demo === "side" ? "side" : "centred"} dialog shrinks from 1200 to 390 wide\`, async ({ page }) => {
    await open(page, { c: "adaptive-dialog", demo })
    await trigger(page).click()
    const field = page.getByLabel("Name")
    await field.fill("half a sentence")
    const wide = await box(page)
    if (demo === "side") expect(Math.round(wide.x + wide.width)).toBe(1200)
    else expect(Math.abs(wide.x + wide.width / 2 - 600)).toBeLessThan(2)
    await field.evaluate((node) => ((node as HTMLElement).dataset.same = "yes"))
    await page.setViewportSize({ width: 390, height: 800 })
    await expect(field).toHaveValue("half a sentence")
    await expect(field).toHaveAttribute("data-same", "yes")
    await expect(field).toBeFocused()
    const narrow = await box(page)
    expect(Math.round(narrow.x)).toBe(0)
    expect(Math.round(narrow.width)).toBe(390)
    expect(Math.round(narrow.y + narrow.height)).toBe(800)
    expect(narrow.height).toBeLessThanOrEqual(800 * 0.92 + 1)
  })
}

test("stays open when beforeClose says no, to Escape, a press outside and both close buttons", async ({ page }) => {
  await open(page, { c: "adaptive-dialog", demo: "refusing" })
  await trigger(page).click()
  await box(page)
  await page.keyboard.press("Escape")
  await page.mouse.click(10, 10)
  await dialog(page).getByRole("button", { name: "Close" }).click()
  await dialog(page).getByRole("button", { name: "Cancel" }).click()
  await page.waitForTimeout(250)
  await expect(dialog(page)).toBeVisible()
  await expect(page.getByTestId("state")).toHaveText("open")
})

test("waits for a slow answer before closing or staying", async ({ page }) => {
  await open(page, { c: "adaptive-dialog", demo: "slowRefusal" })
  await trigger(page).click()
  await page.keyboard.press("Escape")
  await page.keyboard.press("Escape")
  await page.waitForTimeout(350)
  await expect(dialog(page)).toBeVisible()

  await open(page, { c: "adaptive-dialog", demo: "slowApproval" })
  await trigger(page).click()
  await page.keyboard.press("Escape")
  await expect(dialog(page)).toBeVisible()
  await expect(dialog(page)).toHaveCount(0)
  await expect(trigger(page)).toBeFocused()
})

test("keeps the footer buttons in view when the on-screen keyboard covers the page", async ({ page }) => {
  await page.addInitScript(() => {
    const fake = Object.assign(new EventTarget(), { width: 390, height: 844, offsetTop: 0, offsetLeft: 0, scale: 1 })
    Object.defineProperty(window, "visualViewport", { configurable: true, value: fake })
  })
  for (const demo of ["normal", "side"]) {
    for (const width of [390, 1200]) {
      await open(page, { c: "adaptive-dialog", demo, width, height: 844 })
      await trigger(page).click()
      await box(page)
      await page.evaluate(() => {
        const viewport = window.visualViewport as unknown as EventTarget & { height: number }
        viewport.height = 420
        viewport.dispatchEvent(new Event("resize"))
      })
      const save = dialog(page).getByRole("button", { name: "Save" })
      await expect.poll(async () => Math.round((await save.boundingBox())!.y + (await save.boundingBox())!.height)).toBeLessThanOrEqual(420)
      expect((await dialog(page).boundingBox())!.y).toBeGreaterThanOrEqual(0)
    }
  }
})

test("can be opened, filled and closed with the keyboard alone", async ({ page }) => {
  await open(page, { c: "adaptive-dialog" })
  await trigger(page).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByLabel("Name")).toBeFocused()
  await page.keyboard.type("Reef")
  await page.keyboard.press("Escape")
  await expect(dialog(page)).toHaveCount(0)
  await expect(trigger(page)).toBeFocused()
})

test("lets the keyboard scroll a body that holds nothing to focus", async ({ page }) => {
  await open(page, { c: "adaptive-dialog", demo: "reading" })
  await page.getByRole("button", { name: "Read the terms" }).click()
  const body = page.locator("[data-slot=adaptive-dialog-body]")
  await expect(body).toHaveAttribute("tabindex", "0")
  await body.focus()
  await page.keyboard.press("PageDown")
  await expect.poll(() => body.evaluate((node) => node.scrollTop)).toBeGreaterThan(0)
})

test("does not drop focus on the page body when the opener is gone", async ({ page }) => {
  await open(page, { c: "adaptive-dialog", demo: "vanishing" })
  await page.getByRole("button", { name: "Open once" }).click()
  await box(page)
  await page.keyboard.press("Escape")
  await expect(dialog(page)).toHaveCount(0)
  await expectFocusKept(page)
})

test("never stacks a second dialog, and opens again straight after closing", async ({ page }) => {
  await open(page, { c: "adaptive-dialog" })
  await hammer(page, trigger(page))
  // Presses after the first land on the backdrop, so the dialog may well be closed again.
  expect(await dialog(page).count()).toBeLessThanOrEqual(1)
  await page.keyboard.press("Escape")
  await expect(dialog(page)).toHaveCount(0)
  await trigger(page).click()
  await box(page)
  await page.keyboard.press("Escape")
  await trigger(page).focus()
  await page.keyboard.press("Enter")
  await expect(dialog(page)).toHaveCount(1)
  await expect(dialog(page)).toHaveAttribute("data-open", "")
})

test("never lets a press reach the page underneath while it is leaving", async ({ page }) => {
  await open(page, { c: "adaptive-dialog" })
  await trigger(page).click()
  await box(page)
  const under = await page.evaluate(() => {
    const rect = [...document.querySelectorAll("button")].find((b) => b.textContent === "Edit project")!.getBoundingClientRect()
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
  })
  await page.keyboard.press("Escape")
  const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.textContent === "Edit project", under)
  expect(hit).toBe(false)
})

test("fits its own content at 320 px, with the footer still on screen", async ({ page }) => {
  await open(page, { c: "adaptive-dialog", demo: "worst", width: 320, height: 568 })
  await box(page)
  await expectNoOverflow(page)
  const wider = await dialog(page).evaluate((node) => [node, ...node.querySelectorAll<HTMLElement>("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible" && !e.matches("input, .sr-only")).map((e) => e.outerHTML.slice(0, 100)))
  expect(wider).toEqual([])
  await expect(dialog(page).getByRole("button", { name: "Save" })).toBeInViewport({ ratio: 1 })
})

test("arrives in 320 ms, leaves in 160 ms, and does not move when motion is reduced", async ({ page }) => {
  await open(page, { c: "adaptive-dialog", demo: "side" })
  const times = () => page.evaluate(() => [...document.querySelectorAll("[data-slot=dialog-overlay], [data-slot=dialog-content]")].map((e) => getComputedStyle(e).animationDuration))
  await trigger(page).click()
  expect(await times()).toEqual(["0.32s", "0.32s"])
  await box(page)
  await page.keyboard.press("Escape")
  expect(await times()).toEqual(["0.16s", "0.16s"])

  await open(page, { c: "adaptive-dialog", reduced: true })
  await trigger(page).click()
  await expect(dialog(page)).toBeVisible()
  expect(await movingTime(page)).toBe(0)
})
`;export{e as default};
