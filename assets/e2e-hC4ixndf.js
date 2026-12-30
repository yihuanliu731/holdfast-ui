const e=`import { expect, open, settled, test } from "../../tests/helpers"

const row = (page: import("@playwright/test").Page) => page.locator("[data-slot=avatar-stack] button").first()
const middles = (page: import("@playwright/test").Page) => page.locator("[data-person]").evaluateAll((all) => all.map((one) => { const box = one.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 } }))

test("the one under the pointer is lifted, and the closer a neighbour, the further it makes way", async ({ page }) => {
  await open(page, { c: "avatar-stack", demo: "one" })
  const rest = await middles(page)
  await page.mouse.move(rest[2]!.x, rest[2]!.y)
  await expect.poll(async () => Math.round(rest[2]!.y - (await middles(page))[2]!.y)).toBe(8)
  const now = await middles(page), moved = now.map((one, i) => Math.abs(one.x - rest[i]!.x))
  expect(moved[2]).toBeLessThan(1)
  expect(moved[1]!).toBeGreaterThan(moved[0]!)
  expect(moved[3]!).toBeGreaterThan(moved[4]!)
  // Nothing lies on it any more.
  expect(now[3]!.x - now[2]!.x).toBeGreaterThan(40)
  await expect(page.locator("[data-slot=avatar-name]")).toContainText("Bruno Costa")
  await page.mouse.move(5, 5)
  await expect.poll(async () => (await middles(page)).map((one) => Math.round(one.x))).toEqual(rest.map((one) => Math.round(one.x)))
})

test("by keyboard: arrows go from name to name, Enter opens everybody, Escape comes back", async ({ page }) => {
  await open(page, { c: "avatar-stack", demo: "one" })
  await page.keyboard.press("Tab")
  await expect(row(page)).toBeFocused()
  const name = page.locator("[data-slot=avatar-name]")
  await expect(name).toContainText("Ada Park")
  await page.keyboard.press("ArrowRight")
  await expect(name).toContainText("Chen Wei")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog").getByRole("listitem")).toHaveCount(10)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(row(page)).toBeFocused()
})

test("somebody in the list can be chosen with the keyboard alone", async ({ page }) => {
  await open(page, { c: "avatar-stack", demo: "one" })
  await page.keyboard.press("Tab")
  await page.keyboard.press("Enter")
  await page.getByRole("dialog").getByRole("button", { name: /Chen Wei/ }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("chosen")).toHaveText("Chen Wei")
})

test("is one button that names who can be seen and how many more there are", async ({ page }) => {
  await open(page, { c: "avatar-stack", demo: "one" })
  await expect(row(page)).toHaveAccessibleName("Watching: Ada Park, Chen Wei, Bruno Costa, Mina Holm, Dana Okafor and 5 more. Show everybody")
})

test("says who joined and who left, and the others close the gap", async ({ page }) => {
  await open(page, { c: "avatar-stack" })
  const before = await middles(page), said = page.locator("[data-slot=live-region]")
  await expect(said).toHaveText("")
  await page.getByRole("button", { name: "Somebody leaves" }).click()
  await expect(said).toHaveText("Bruno Costa left")
  await expect(page.locator("[data-gone]")).toHaveCount(0)
  await expect(page.locator("[data-person=bruno]")).toHaveCount(0)
  await expect.poll(async () => (await middles(page)).map((one) => Math.round(one.x))).toEqual(before.map((one) => Math.round(one.x)))
  await page.getByRole("button", { name: "Somebody joins" }).click()
  await expect(said).toHaveText("Bruno Costa joined")
})

test("pressed again and again, it neither loses nor doubles anybody", async ({ page }) => {
  await open(page, { c: "avatar-stack" })
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Somebody leaves" }).click({ delay: 0 })
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Somebody joins" }).click({ delay: 0 })
  await expect(page.locator("[data-gone]")).toHaveCount(0)
  await settled(page)
  // Eight, less four, plus three: five faces and two more.
  await expect(page.locator("[data-person]")).toHaveCount(6)
  await expect(page.locator("[data-person='*more']")).toHaveText("+2")
})

test("a picture that does not load leaves the letters of the name, 林夏 as 夏", async ({ page }) => {
  await open(page, { c: "avatar-stack", demo: "worst" })
  await expect(page.locator("[data-person=x]")).toHaveText("AP")
  await open(page, { c: "avatar-stack", locale: "zh" })
  await expect(page.locator("[data-person=ada]")).toHaveText("夏")
  await expect(page.locator("[data-person=chen]")).toHaveText("青林")
})

test("from right to left, the first stands on the right, and the arrow keys and the pointer find who is there", async ({ page }) => {
  await open(page, { c: "avatar-stack", demo: "rtl" })
  const first = page.locator("[data-slot=avatar-stack]").first(), box = (await row(page).boundingBox())!, rest = (await middles(page)).slice(0, 6), name = page.locator("[data-slot=avatar-name]").first()
  // The row fills its button from the right edge to the left one.
  expect(Math.abs(box.x + box.width - rest[0]!.x - 20)).toBeLessThan(1)
  expect(Math.abs(rest[5]!.x - 20 - box.x)).toBeLessThan(1)
  for (let i = 1; i < 6; i++) expect(rest[i - 1]!.x - rest[i]!.x).toBeCloseTo(30, 0)
  await page.keyboard.press("Tab")
  await expect(name).toContainText("Ada Park")
  await page.keyboard.press("ArrowLeft")
  await expect(name).toContainText("Chen Wei")
  await page.keyboard.press("ArrowRight")
  await expect(name).toContainText("Ada Park")
  await page.mouse.move(rest[2]!.x, rest[2]!.y)
  await expect(name).toContainText("Bruno Costa")
  await expect.poll(async () => Math.round(rest[2]!.y - (await middles(page))[2]!.y)).toBe(8)
  const now = await middles(page)
  expect(now[2]!.x - now[3]!.x).toBeGreaterThan(40)
  await expect.poll(async () => { const tag = (await name.boundingBox())!; return Math.abs(tag.x + tag.width / 2 - rest[2]!.x) }).toBeLessThan(2)
  // "+5" and not "5+", and a wide number stays inside of its button.
  const more = await first.locator("[data-person='*more']").evaluate((node) => {
    const text = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), words = text.nextNode()!, range = document.createRange(), place = (at: number) => { range.setStart(words, at); range.setEnd(words, at + 1); return range.getBoundingClientRect().x }
    return place(0) < place(1)
  })
  expect(more).toBe(true)
  const small = page.locator("[data-slot=avatar-stack] button").nth(1), wide = (await small.locator("[data-person='*more'] > span").boundingBox())!, edge = (await small.boundingBox())!
  expect(wide.x).toBeGreaterThanOrEqual(edge.x - 0.5)
})
`;export{e as default};
