const e=`import type { Page } from "@playwright/test"
import { expect, expectAxeClean, expectFocusKept, open, settled, test } from "../../tests/helpers"

const answer = (page: Page) => page.locator("[data-slot=answer-stream]")
const ask = (page: Page) => page.getByRole("button", { name: "Ask" }).click()
const finished = (page: Page) => expect(page.getByRole("button", { name: "Good answer" })).toBeVisible({ timeout: 15_000 })

test("arrives in gusts and is read at an even pace", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "even" })
  await ask(page)
  await expect(answer(page)).toHaveAttribute("data-status", "writing")
  await page.waitForTimeout(2000)
  const [given, seen] = await page.evaluate(() => new Promise<number[][]>((done) => {
    const arrived = document.querySelector("[data-testid=arrived]")!, shown = document.querySelector("[data-slot=answer-stream] [data-content]")!
    const steps: number[][] = [[], []], before = [Number(arrived.textContent), shown.textContent!.length]
    const timer = setInterval(() => {
      ;[Number(arrived.textContent), shown.textContent!.length].forEach((now, i) => { steps[i].push(now - before[i]); before[i] = now })
      if (steps[0].length === 12) { clearInterval(timer); done(steps) }
    }, 200)
  }))
  // How far the steps are apart from each other, measured by their mean.
  const spread = (steps: number[]) => { const mean = steps.reduce((a, b) => a + b) / steps.length; return Math.sqrt(steps.reduce((sum, n) => sum + (n - mean) ** 2, 0) / steps.length) / mean }
  expect(Math.min(...seen)).toBeGreaterThan(0)
  expect(spread(seen)).toBeLessThan(spread(given) / 2)
})

test("half-written Markdown never shows its signs", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "driven" })
  await page.evaluate(() => {
    const seen = new Set<string>()
    Object.assign(window, { __seen: seen })
    const look = () => { for (const sign of document.querySelector("[data-slot=answer-stream]")!.textContent!.match(/\\*+|\`+|\\||#+|\\[|\\]/g) ?? []) seen.add(sign); requestAnimationFrame(look) }
    look()
  })
  await ask(page)
  await finished(page)
  expect(await page.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen])).toEqual([])
  await expect(answer(page).getByRole("table").getByRole("row")).toHaveCount(4)
  await expect(answer(page).getByRole("heading", { name: "What I would do" })).toBeVisible()
  await expect(answer(page).getByRole("listitem").filter({ hasText: "Sign with North Shore" }).locator("code")).toHaveText("300")
  await expect(answer(page).locator("pre")).toHaveText('const cheaper = parcels <= 400 ? "north" : "hill"')
})

test("by keyboard alone: the numbers open their source, Escape closes it, thoughts unfold, a rating can be taken back", async ({ page, browserName }) => {
  // Safari keeps Tab for fields and buttons; with Option it goes to links as well.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"
  await open(page, { c: "answer-stream", demo: "driven" })
  await page.getByRole("button", { name: "Ask" }).focus()
  await page.keyboard.press("Enter")
  await finished(page)
  const thoughts = page.getByRole("button", { name: /Thought for/ })
  await thoughts.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByText("Reading both offers")).toBeVisible()
  await expect(thoughts).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press(tab)
  const card = page.getByRole("dialog")
  await expect(card).toContainText("Offer from North Shore, page 2")
  await page.keyboard.press(tab)
  await page.keyboard.press(tab)
  await expect(card).toContainText("Terms and surcharges")
  const second = answer(page).getByRole("link", { name: "Source 2: Terms and surcharges, 2027" }).first()
  await expect(second).toBeFocused()
  await expectAxeClean(page)
  await page.keyboard.press("Escape")
  await expect(card).toHaveCount(0)
  await expect(second).toBeFocused()
  const good = page.getByRole("button", { name: "Good answer" })
  await good.focus()
  await page.keyboard.press("Enter")
  await expect(good).toHaveAttribute("aria-pressed", "true")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("rated")).toHaveText("null")
})

test("stops where it is, goes on from there, and the focus is not lost on the way", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "driven" })
  await ask(page)
  await expect(answer(page).getByText("Of the two offers")).toBeVisible()
  await page.getByRole("button", { name: "Stop" }).click()
  await expect(page.getByText("Stopped here.", { exact: true })).toBeVisible()
  await expectFocusKept(page)
  const kept = (await page.getByTestId("arrived").textContent())!
  await page.waitForTimeout(500)
  await expect(page.getByTestId("arrived")).toHaveText(kept)
  await expect(answer(page).getByText("Of the two offers")).toBeVisible()
  await page.getByRole("button", { name: "Continue from here" }).click()
  await expectFocusKept(page)
  await expect(answer(page).getByText("Of the two offers")).toBeVisible()
  await finished(page)
  await expect(page.getByText("Stopped here.", { exact: true })).toHaveCount(0)
})

test("a failure keeps what is written, says why, and can go on from the break", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "breaking" })
  await ask(page)
  await expect(page.getByRole("alert")).toContainText("It broke off here. The connection was lost.", { timeout: 15_000 })
  await expect(answer(page).getByText("Of the two offers")).toBeVisible()
  await page.getByRole("button", { name: "Continue from here" }).click()
  await expect(page.getByRole("alert")).toHaveCount(0)
  await finished(page)
  await expect(answer(page).locator("pre")).toBeVisible()
})

test("follows the end only while the reader is there, and leads back on request", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "boxed" })
  await ask(page)
  const box = page.getByRole("region", { name: "Answer" }), below = () => box.evaluate((e) => e.scrollHeight - e.clientHeight - e.scrollTop)
  await expect.poll(() => box.evaluate((e) => e.scrollTop), { timeout: 10_000 }).toBeGreaterThan(60)
  await box.hover()
  await page.mouse.wheel(0, -400)
  const latest = page.getByRole("button", { name: "Back to the latest" })
  await expect(latest).toBeVisible()
  // The wheel may still be turning out.
  let at = -1
  await expect.poll(async () => { const now = await box.evaluate((e) => e.scrollTop), rests = now === at; at = now; return rests }, { intervals: [200] }).toBe(true)
  await page.waitForTimeout(700)
  expect(await box.evaluate((e) => e.scrollTop)).toBe(at)
  await latest.click()
  await expect.poll(below).toBeLessThan(4)
  await expect(latest).toHaveCount(0)
  await expectFocusKept(page)
  await finished(page)
  await expect.poll(below).toBeLessThan(4)
})

test("is read out as a whole once it is finished, not word by word", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "driven" })
  await page.evaluate(() => {
    const said: string[] = [], region = document.querySelector("[data-slot=live-region]")!
    Object.assign(window, { __said: said })
    new MutationObserver(() => said.push(region.textContent!)).observe(region, { subtree: true, childList: true, characterData: true })
  })
  await ask(page)
  await finished(page)
  const said = await page.evaluate(() => (window as unknown as { __said: string[] }).__said)
  expect(said).toHaveLength(2)
  expect(said[0]).toBe("The answer is being written.")
  expect(said[1]).toMatch(/^Of the two offers, North Shore is the better one, as long as/)
  expect(said[1]).not.toMatch(/[*\`|#]/)
})

test("text can never become markup, and only real addresses become links", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "worst" })
  await expect(answer(page).getByText('<script>alert("never")<\/script>')).toBeVisible()
  await expect(answer(page).locator("script, img")).toHaveCount(0)
  expect(await answer(page).locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? "").filter((href) => /script/i.test(href)))).toEqual([])
  await expect(answer(page).getByText("no such address")).toBeVisible()
})

test("a page can take hold of it with a ref, to lead somebody to the answer", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "held" })
  await page.getByRole("button", { name: "Go to the answer" }).click()
  await expect(answer(page)).toBeFocused()
})

const lit = (page: Page) => answer(page).locator("[data-claim][data-lit]")
const sources = (page: Page) => page.getByRole("toolbar", { name: "Sources" }).getByRole("link")

test("a number lights the sentence it stands for and its source below; the card never covers that sentence", async ({ page }) => {
  await open(page, { c: "answer-stream", width: 640, height: 900 })
  const card = page.getByRole("dialog")
  for (const [n, i, words] of [[1, 0, "Of the two offers"], [2, 0, "From the 401st parcel on"], [3, 0, "Hill & Dale has no such clause"], [2, 1, "As it stands"]] as const) {
    await answer(page).locator(\`[data-cite="\${n}"]\`).nth(i).hover()
    await expect(lit(page)).toHaveCount(1)
    await expect(lit(page)).toHaveText(new RegExp(\`^\${words}\`))
    await expect(sources(page).nth(n - 1)).toHaveAttribute("data-lit", "true")
    await expect(answer(page).locator("a[data-lit]:not([data-cite])")).toHaveCount(1)
    await settled(page)
    const [a, b] = [(await card.boundingBox())!, (await lit(page).boundingBox())!]
    expect(a.y >= b.y + b.height || a.y + a.height <= b.y).toBe(true)
  }
  await page.mouse.move(5, 5)
  await expect(card).toHaveCount(0)
  await expect(answer(page).locator("[data-lit]")).toHaveCount(0)
})

test("a source lights every sentence that leans on it; Tab stops there once, and the arrow keys go from one to the next", async ({ page, browserName }) => {
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"
  await open(page, { c: "answer-stream" })
  await page.getByRole("button", { name: "Copy code" }).focus()
  // The code itself can be scrolled, so it comes first.
  await page.keyboard.press(tab)
  await page.keyboard.press(tab)
  await expect(sources(page).nth(0)).toBeFocused()
  await expect(lit(page)).toHaveText([/^Of the two offers/])
  await page.keyboard.press("ArrowRight")
  await expect(sources(page).nth(1)).toBeFocused()
  await expect(lit(page)).toHaveText([/^From the 401st parcel on/, /^As it stands/])
  await expectAxeClean(page)
  await page.keyboard.press("End")
  await expect(lit(page)).toHaveText([/^Hill & Dale has no such clause/])
  await page.keyboard.press(tab)
  await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeFocused()
  await expect(answer(page).locator("[data-lit], [data-quiet]")).toHaveCount(0)
})

test("nothing is laid under a sentence that is still being written, and what stands there is not drawn again", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "growing" })
  await answer(page).locator("[data-cite]").hover()
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(lit(page)).toHaveCount(0)
  const word = await answer(page).getByText("holds", { exact: true }).elementHandle()
  await page.evaluate(() => window.dispatchEvent(new Event("go-on")))
  await expect(lit(page)).toHaveText([/^The price holds .* month.*\\.$/])
  expect(await word!.evaluate((node) => node.isConnected)).toBe(true)
})

test("where one sentence leans on two sources, each number lights its own part; a number in the middle lights the whole sentence", async ({ page }) => {
  await open(page, { c: "answer-stream", demo: "parts" })
  const said = async () => (await lit(page).allTextContents()).join("").replace(/\\u2060\\d/g, "").replace(/\\s+/g, " ")
  for (const [i, words] of [[0, "North Shore asks 0.74 a parcel ,"], [1, "while Hill & Dale never adds a surcharge ."], [2, "The terms can change at any time."]] as const) {
    await answer(page).locator("[data-cite]").nth(i).hover()
    await expect.poll(said).toBe(words)
    await page.mouse.move(5, 5)
    await expect(page.getByRole("dialog")).toHaveCount(0)
  }
  // Nothing is said about a sentence without a source.
  await expect(answer(page).getByText("months.", { exact: true }).locator("xpath=ancestor::*[@data-claim]")).toHaveCount(0)
})

test("words and numbers that the sentence and its source share stand out in the quote", async ({ page }) => {
  await open(page, { c: "answer-stream" })
  const shared = page.getByRole("dialog").locator("b")
  await answer(page).locator('[data-cite="1"]').hover()
  await expect(shared).toHaveText(["parcel", "400", "parcels", "month"])
  // Nothing in common: then nothing is picked out.
  await answer(page).locator('[data-cite="3"]').hover()
  await expect(page.getByRole("dialog")).toContainText("no seasonal surcharges")
  await expect(shared).toHaveCount(0)
})

test("Escape closes the card, puts the light out, and gives the keyboard back to the number", async ({ page }) => {
  await open(page, { c: "answer-stream" })
  const number = answer(page).locator('[data-cite="1"]'), card = page.getByRole("dialog")
  await number.hover()
  // Pressed, and not let go: the card waits for it.
  await card.getByRole("link").focus()
  await page.waitForTimeout(400)
  await expect(card).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(card).toHaveCount(0)
  await expect(number).toBeFocused()
  await expect(lit(page)).toHaveCount(0)
})

test.describe("under a finger", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test("a touch on a number opens its card and keeps the sentence lit until the card is closed", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "a screen without a mouse is only emulated in Chromium")
    await open(page, { c: "answer-stream" })
    await answer(page).locator('[data-cite="1"]').tap()
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.waitForTimeout(600)
    await expect(lit(page)).toHaveText([/^Of the two offers/])
    await page.touchscreen.tap(200, 20)
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await expect(lit(page)).toHaveCount(0)
  })
})
`;export{e as default};
