const e=`import type { Locator, Page } from "@playwright/test"

import { expect, hammer, open, settled, test } from "../../tests/helpers"

const grip = (page: Page, name: string) => page.getByRole("button", { name: \`Move \${name}\`, exact: true })
const said = (page: Page) => page.locator("[data-slot=live-region]")
const row = (page: Page, name: string) => page.locator(\`[data-key="\${name}"]\`)
async function middle(target: Locator) {
  const box = (await target.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}
/** Takes hold of a grip and moves the hand to the middle of another row. */
async function carry(page: Page, name: string, to: string) {
  const from = await middle(grip(page, name)), end = await middle(row(page, to))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(end.x, end.y, { steps: 8 })
}

test("a dragged row lands where it is let go, and reports once", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "one" })
  await carry(page, "D", "B")
  await expect(page.getByTestId("calls")).toHaveText("")
  await page.mouse.up()
  await expect(page.getByTestId("order")).toHaveText("ADBCE")
  await expect(page.getByTestId("calls")).toHaveText("D31")
  await expect(grip(page, "D")).toBeFocused()
})

test("Escape in the middle of a drag puts the row back, and nothing is reported", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "one" })
  await carry(page, "D", "A")
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("order")).toHaveText("ABCDE")
  await expect(page.getByTestId("calls")).toHaveText("")
  await expect.poll(async () => (await row(page, "D").boundingBox())!.y > (await row(page, "C").boundingBox())!.y).toBe(true)
})

test("works by keyboard alone, and says the place out loud", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "one" })
  await grip(page, "B").focus()
  await page.keyboard.press("Space")
  await expect(said(page)).toHaveText("B picked up: item 2 of 5")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await expect(said(page)).toHaveText("item 4 of 5")
  await expect(grip(page, "B")).toBeFocused()
  await expect(page.getByTestId("calls")).toHaveText("")
  await page.keyboard.press("Space")
  await expect(page.getByTestId("order")).toHaveText("ACDBE")
  await expect(page.getByTestId("calls")).toHaveText("B13")
  await page.keyboard.press("Space")
  await page.keyboard.press("Home")
  await page.keyboard.press("Escape")
  await expect(said(page)).toHaveText("B put back: item 4 of 5")
  await expect(page.getByTestId("order")).toHaveText("ACDBE")
  await expect(grip(page, "B")).toBeFocused()
})

test("a locked row keeps its number, whatever moves around it", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "pinned" })
  await expect(grip(page, "A")).toHaveCount(0)
  await carry(page, "C", "A")
  await page.mouse.up()
  await expect(page.getByTestId("order")).toHaveText("ACBDE")
})

test("moves between two lists, by hand and by keyboard, and keeps the focus on the row", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "two" })
  await carry(page, "B", "E")
  await page.mouse.up()
  await expect(page.getByTestId("lists")).toHaveText("AC|DBE")
  await grip(page, "D").focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowLeft")
  await expect(said(page)).toHaveText("To do, item 1 of 3")
  await expect(grip(page, "D")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("lists")).toHaveText("DAC|BE")
})

test("when saving fails, the row slides back and says why; until then nothing else can be moved", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "failing" })
  await grip(page, "A").focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("End")
  await page.keyboard.press("Space")
  await hammer(page, grip(page, "C"))
  await expect(page.getByTestId("calls")).toHaveText("A04")
  await expect(page.getByRole("alert")).toHaveText("The server said no.")
  await expect.poll(async () => (await row(page, "A").boundingBox())!.y < (await row(page, "B").boundingBox())!.y).toBe(true)
  await expect(page.getByTestId("calls")).toHaveText("A04")
})

test("near the edge of a long list, the list scrolls by itself", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "worst", height: 900 })
  const box = (await page.locator("[data-slot=sortable-list]").nth(1).boundingBox())!, from = await middle(grip(page, "Step 2"))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x, box.y + box.height - 6, { steps: 6 })
  // As fast as the machine draws, so a slow one takes its time.
  await expect(row(page, "Step 20")).toBeInViewport({ timeout: 15_000 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
})

test("on a touch screen a long press picks up the whole row", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "one" })
  const from = await middle(row(page, "E")), to = await middle(row(page, "A"))
  await row(page, "E").evaluate(async (element, { from, to }) => {
    const send = (type: string, y: number, target: EventTarget = window) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 5, isPrimary: true, pointerType: "touch", clientX: from.x, clientY: y }))
    send("pointerdown", from.y, element)
    await new Promise((done) => setTimeout(done, 420))
    send("pointermove", to.y)
    await new Promise((done) => setTimeout(done, 100))
    send("pointerup", to.y)
  }, { from, to })
  await expect(page.getByTestId("order")).toHaveText("EABCD")
})

/** Presses a button of the page the way an answer from the server arrives: the focus stays where it is. */
const happens = (page: Page, name: string) => page.getByRole("button", { name }).evaluate((button: HTMLElement) => button.click())
const seen = (page: Page) => page.getByRole("listitem").evaluateAll((all) => all.map((li) => ({ key: (li as HTMLElement).dataset.key, y: li.firstElementChild!.getBoundingClientRect().y })).sort((a, b) => a.y - b.y).map(({ key }) => key).join(" "))

test("what arrives while something is moved by keyboard is there at once, and still there after it is put down", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "live" })
  await grip(page, "one").focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowDown")
  await happens(page, "Add last")
  await happens(page, "Add first")
  await expect(page.getByRole("listitem")).toHaveCount(5)
  await expect(grip(page, "one")).toBeFocused()
  await page.keyboard.press("Space")
  // It stays behind the one it was put behind.
  await expect(page.getByTestId("order")).toHaveText("first two one three last")
})

test("what arrives while something is dragged makes room for itself, and is still there afterwards", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "live" })
  await carry(page, "one", "two")
  await happens(page, "Add first")
  await happens(page, "Add last")
  await expect(page.getByRole("listitem")).toHaveCount(5)
  await page.waitForTimeout(500)
  const rows = await page.locator("[data-key]:not([data-held])").evaluateAll((all) => all.map((li) => li.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })).sort((a, b) => a.top - b.top))
  // None of them lies on another.
  for (let i = 1; i < rows.length; i++) expect(rows[i]!.top).toBeGreaterThanOrEqual(rows[i - 1]!.bottom - 0.5)
  const two = await middle(row(page, "two"))
  await page.mouse.move(two.x, two.y + 4, { steps: 4 })
  await page.mouse.up()
  await expect(page.getByTestId("order")).toHaveText("first two one three last")
})

test("when the row in the hand is taken away, the rest can be moved as before", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "live" })
  await grip(page, "one").focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowDown")
  await happens(page, "Take one away")
  await expect(page.getByRole("listitem")).toHaveCount(2)
  await expect(grip(page, "two")).toBeFocused()
  await settled(page)
  await carry(page, "three", "two")
  await page.mouse.up()
  await expect(page.getByTestId("order")).toHaveText("three two")
})

test("waits for anything that can be waited for, and asks for it once", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "live" })
  await happens(page, "Answer later")
  await carry(page, "one", "three")
  await page.mouse.up()
  await expect(page.getByTestId("order")).toHaveText("two three one")
  await expect(page.getByTestId("calls")).toHaveText("sent")
})

test("a move that is refused at once goes back and says why, by hand and by keyboard", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "live" })
  await happens(page, "Refuse at once")
  await grip(page, "one").focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("End")
  await page.keyboard.press("Space")
  await expect(page.getByRole("alert")).toHaveText("Nobody is allowed to do that.")
  await expect.poll(() => seen(page)).toBe("one two three")
  await expect(grip(page, "one")).toBeFocused()
  await carry(page, "three", "one")
  await expect(page.getByRole("alert")).toHaveCount(0)
  await page.mouse.up()
  await expect(page.getByRole("alert")).toHaveText("Nobody is allowed to do that.")
  await expect.poll(() => seen(page)).toBe("one two three")
})

test("from right to left, the arrow keys go to the list that lies in their direction", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "rtl" })
  await grip(page, "B").focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowLeft")
  await expect(said(page)).toHaveText("Done, item 2 of 3")
  await page.keyboard.press("Space")
  await expect(page.getByTestId("lists")).toHaveText("AC|DBE")
})

test("without dragging: a press on the grip picks up, buttons move it, a second press puts it down and saves once", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "one" })
  const down = page.getByRole("button", { name: "Move down" }), up = page.getByRole("button", { name: "Move up" }), high = (await row(page, "B").boundingBox())!.height
  await expect(down).toHaveCount(0)
  await grip(page, "B").click()
  await expect(said(page)).toHaveText("B picked up: item 2 of 5")
  await expect(down).toBeVisible()
  expect((await row(page, "B").boundingBox())!.height).toBe(high)
  await down.click()
  await expect(said(page)).toHaveText("item 3 of 5")
  await expect(down).toBeFocused()
  // Under a hand that stays where it is there is another row by now. It still means the same button.
  const spot = await middle(down)
  await settled(page)
  await down.click()
  await expect(said(page)).toHaveText("item 4 of 5")
  await settled(page)
  const at = await middle(down)
  await page.mouse.click(at.x, at.y)
  await expect(said(page)).toHaveText("item 5 of 5")
  await page.mouse.click(at.x, at.y)
  await expect(said(page)).toHaveText("item 5 of 5")
  expect(at.y).toBeGreaterThan(spot.y)
  // At the end it can no longer be pressed, but it is still there.
  await expect(down).toHaveAttribute("aria-disabled", "true")
  await expect(up).not.toHaveAttribute("aria-disabled")
  await up.click()
  await expect(said(page)).toHaveText("item 4 of 5")
  await expect(page.getByTestId("calls")).toHaveText("")
  await grip(page, "B").click()
  await expect(page.getByTestId("order")).toHaveText("ACDBE")
  await expect(page.getByTestId("calls")).toHaveText("B13")
  await expect(down).toHaveCount(0)
  await expect(grip(page, "B")).toBeFocused()
})

test("pressed somewhere else, what was picked up goes back, and the focus goes where the press was", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "live" })
  await grip(page, "one").click()
  await page.getByRole("button", { name: "Move down" }).click()
  await expect.poll(() => seen(page)).toBe("two one three")
  const note = page.getByRole("textbox", { name: "Note" })
  await note.click()
  await expect.poll(() => seen(page)).toBe("one two three")
  await expect(page.getByRole("button", { name: "Move down" })).toHaveCount(0)
  await page.waitForTimeout(100)
  await expect(note).toBeFocused()
  await expect(page.getByTestId("order")).toHaveText("one two three")
  // From one grip straight to another: the first goes back, the second is picked up.
  await grip(page, "one").click()
  await page.getByRole("button", { name: "Move down" }).click()
  await settled(page)
  await grip(page, "three").click()
  await page.waitForTimeout(100)
  await page.getByRole("button", { name: "Move up" }).click()
  await grip(page, "three").click()
  await expect(page.getByTestId("order")).toHaveText("one three two")
})

test("with several lists, one more button takes it to the other, and the keys work from the buttons too", async ({ page }) => {
  await open(page, { c: "sortable-list", demo: "two" })
  await grip(page, "B").click()
  await page.getByRole("button", { name: "Move to Done" }).click()
  await expect(said(page)).toHaveText("Done, item 2 of 3")
  await expect(page.getByRole("button", { name: "Move to To do" })).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(said(page)).toHaveText("Done, item 3 of 3")
  await grip(page, "B").click()
  await expect(page.getByTestId("lists")).toHaveText("AC|DEB")
  await grip(page, "D").focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("Tab")
  await page.keyboard.press("Tab")
  await expect(page.getByRole("button", { name: "Move down" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(said(page)).toHaveText("Done, item 2 of 3")
  await page.keyboard.press("Escape")
  await expect(said(page)).toHaveText("D put back: Done, item 1 of 3")
  await expect(grip(page, "D")).toBeFocused()
  await expect(page.getByTestId("lists")).toHaveText("AC|DEB")
})

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test("with single taps alone a row is picked up, moved and put down", async ({ page, browserName }) => {
    await open(page, { c: "sortable-list", demo: "one" })
    const up = page.getByRole("button", { name: "Move up" }), high = (await row(page, "D").boundingBox())!.height
    await grip(page, "D").tap()
    await expect(up).toBeVisible()
    await settled(page)
    const box = (await up.boundingBox())!
    // Only Chromium can pretend to have a coarse pointer.
    if (browserName === "chromium") expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.5)
    expect((await row(page, "D").boundingBox())!.height).toBe(high)
    await up.tap()
    await expect(said(page)).toHaveText("item 3 of 5")
    await expect(up).toBeFocused()
    await settled(page)
    await up.tap()
    await expect(said(page)).toHaveText("item 2 of 5")
    await expect(page.getByTestId("calls")).toHaveText("")
    await settled(page)
    await grip(page, "D").tap()
    await expect(page.getByTestId("order")).toHaveText("ADBCE")
    await expect(page.getByTestId("calls")).toHaveText("D31")
    // A tap somewhere else puts it back.
    await grip(page, "D").tap()
    await up.tap()
    await page.touchscreen.tap(200, 700)
    await expect(up).toHaveCount(0)
    await expect(page.getByTestId("order")).toHaveText("ADBCE")
  })
})
`;export{e as default};
