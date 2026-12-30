const e=`import type { Page } from "@playwright/test"
import { expect, hammer, open, settled, test } from "../../tests/helpers"

const scene = { c: "file-drop", demo: "one" }
const text = (name: string, size = 100) => ({ name, mimeType: "text/plain", buffer: Buffer.alloc(size, "a") })
const choose = (page: Page) => page.getByRole("button", { name: "Choose files" })
const list = (page: Page) => page.getByTestId("files")
/** What the server does next with one file. */
const server = (page: Page, name: string, what: "onProgress" | "done" | "fail", value: unknown) =>
  page.evaluate(([n, w, v]) => (window as never as { server: Record<string, Record<string, (v: unknown) => void>> }).server[n as string]![w as string]!(v), [name, what, value])
const drag = (page: Page, type: string, names: string[]) => page.locator("[data-slot=file-drop]").evaluate((box, [kind, files]) => {
  const data = new DataTransfer()
  for (const name of files as string[]) data.items.add(new File(["a"], name, { type: "text/plain" }))
  box.dispatchEvent(new DragEvent(kind as string, { bubbles: true, cancelable: true, dataTransfer: data }))
}, [type, names])

test("the limits are said before anything is chosen", async ({ page }) => {
  await open(page, scene)
  await expect(page.getByText("TXT, images · up to 2 KB each · 4 files at most")).toBeVisible()
  await expect(choose(page)).toHaveAccessibleDescription(/up to 2\\sKB each/)
})

test("opens for files that hang over it, and closes when Escape takes them away", async ({ page }) => {
  await open(page, scene)
  await drag(page, "dragenter", ["a.txt", "b.txt"])
  await drag(page, "dragover", ["a.txt", "b.txt"])
  await expect(page.getByText("Let go to add 2 files")).toBeVisible()
  // A browser reports Escape as leaving.
  await drag(page, "dragleave", ["a.txt", "b.txt"])
  await expect(page.getByText("Drop files here")).toBeVisible()
  await drag(page, "dragenter", ["a.txt"])
  await drag(page, "drop", ["a.txt"])
  await expect(list(page)).toHaveText("a.txt:sending")
})

test("sends as many at a time as it was told, and the row fills up while it does", async ({ page }) => {
  await open(page, scene)
  await choose(page).setInputFiles([text("a.txt"), text("b.txt"), text("c.txt")])
  await expect(list(page)).toHaveText("a.txt:sending b.txt:sending c.txt:waiting")
  await server(page, "a.txt", "onProgress", 0.5)
  const row = page.getByRole("listitem").filter({ hasText: "a.txt" }), bar = row.getByRole("progressbar")
  await expect(bar).toHaveAttribute("aria-valuenow", "50")
  await expect.poll(async () => (await bar.boundingBox())!.width / (await row.boundingBox())!.width).toBeCloseTo(0.5, 1)
  await server(page, "a.txt", "done", "id-1")
  await expect(list(page)).toHaveText("a.txt:done b.txt:sending c.txt:sending")
  await expect(page.locator("[data-slot=live-region]")).toHaveText("a.txt uploaded")
})

test("says which file is not let in and why, and sends the others", async ({ page }) => {
  await open(page, scene)
  await choose(page).setInputFiles([text("ok.txt"), text("big.txt", 5000), { ...text("film.mov"), mimeType: "video/quicktime" }])
  await expect(list(page)).toHaveText("ok.txt:sending")
  await expect(page.getByText("2 files were not added", { exact: true })).toBeVisible()
  await expect(page.getByRole("listitem").filter({ hasText: "big.txt" })).toContainText("4.9 KB, the limit is 2 KB")
  await expect(page.getByRole("listitem").filter({ hasText: "film.mov" })).toContainText("this kind of file is not accepted")
  await choose(page).setInputFiles([1, 2, 3, 4].map((n) => text(\`\${n}.txt\`)))
  await expect(page.getByRole("listitem").filter({ hasText: "4.txt" })).toContainText("there is room for 4")
})

test("a file that failed can be tried again, alone or together with the others", async ({ page }) => {
  await open(page, scene)
  await choose(page).setInputFiles([text("a.txt"), text("b.txt")])
  await server(page, "a.txt", "fail", "The disk is full")
  await expect(page.getByText("The disk is full")).toBeVisible()
  await page.getByRole("button", { name: "Try again: a.txt" }).press("Enter")
  await expect(list(page)).toHaveText("a.txt:sending b.txt:sending")
  await expect(page.getByRole("button", { name: "Cancel a.txt" })).toBeFocused()
  await server(page, "a.txt", "fail", "The disk is full")
  await server(page, "b.txt", "fail", "The disk is full")
  await settled(page)
  await hammer(page, page.getByRole("button", { name: "Try all 2 again" }), 3)
  await expect(list(page)).toHaveText("a.txt:sending b.txt:sending")
})

test("cancel stops the request, and the focus goes on to the next file", async ({ page }) => {
  await open(page, scene)
  await choose(page).setInputFiles([text("a.txt"), text("b.txt"), text("c.txt")])
  await page.getByRole("button", { name: "Cancel a.txt" }).press("Enter")
  await expect(list(page)).toHaveText("b.txt:sending c.txt:sending")
  expect(await page.evaluate(() => (window as never as { server: Record<string, { signal: AbortSignal }> }).server["a.txt"]!.signal.aborted)).toBe(true)
  await expect(page.getByRole("button", { name: "Cancel b.txt" })).toBeFocused()
  await page.keyboard.press("Enter")
  await page.keyboard.press("Enter")
  await expect(list(page)).toHaveText("")
  await expect(choose(page)).toBeFocused()
})

test("letting go beside the box does not open the file and lose the page", async ({ page }) => {
  await open(page, scene)
  expect(await page.evaluate(() => {
    const data = new DataTransfer()
    data.items.add(new File(["a"], "a.txt"))
    return document.body.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: data }))
  })).toBe(false)
})

test("in a form row the label leads to it, hint, limits and error are read with it, and what the server gave back is sent", async ({ page }) => {
  await open(page, { ...scene, demo: "form" })
  const field = page.getByRole("button", { name: "Attachments: Choose files" })
  // Pressing the label of a file field opens the file dialog, as it does with a plain one.
  const [dialog] = await Promise.all([page.waitForEvent("filechooser"), page.locator("label", { hasText: "Attachments" }).click({ position: { x: 5, y: 8 } })])
  await dialog.setFiles([text("then.txt")])
  await expect(field).toHaveAccessibleDescription(/TXT.*Plans and photos\\./)
  await page.getByRole("button", { name: "Complain" }).click()
  await expect(field).toHaveAccessibleDescription(/Add at least one file\\./)
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(page.locator("[data-slot=file-drop]")).toHaveAttribute("data-invalid", "true")
  await page.getByRole("button", { name: "Send" }).click()
  await expect(page.getByTestId("sent")).toHaveText("files=id of old.txt&files=id of then.txt")
})

test("disabled, files can be neither added nor removed nor sent, and one that is dropped does not take the page away", async ({ page }) => {
  await open(page, { ...scene, demo: "form" })
  const box = page.locator("[data-slot=file-drop]")
  await box.locator("input[type=file]").setInputFiles([text("throw.txt")])
  await expect(page.getByText("Not signed in")).toBeVisible()
  await page.getByRole("button", { name: "Lock" }).click()
  for (const button of await box.locator("button, input[type=file]").all()) await expect(button).toBeDisabled()
  await hammer(page, box.getByRole("button", { name: "Remove old.txt" }), 2)
  await expect(box.getByRole("listitem")).toHaveCount(2)
  const kept = await box.evaluate((element) => {
    const data = new DataTransfer()
    data.items.add(new File(["a"], "a.txt"))
    return ["dragenter", "dragover", "drop"].map((kind) => element.dispatchEvent(new DragEvent(kind, { bubbles: true, cancelable: true, dataTransfer: data })))
  })
  // \`false\` is "taken care of": the browser does not open the file.
  expect(kept.slice(1)).toEqual([false, false])
  await expect(box.getByRole("listitem")).toHaveCount(2)
  await expect(box).not.toHaveAttribute("data-over", "true")
  await page.getByRole("button", { name: "Send" }).click()
  await expect(page.getByTestId("sent")).toHaveText("nothing")
})

test("takes files from the clipboard, next to your own handler for pasting", async ({ page }) => {
  await open(page, { ...scene, demo: "form" })
  await page.locator("[data-slot=file-drop]").evaluate((element) => {
    const data = new DataTransfer()
    data.items.add(new File(["a"], "pasted.txt"))
    const event = new Event("paste", { bubbles: true, cancelable: true })
    Object.defineProperty(event, "clipboardData", { value: data })
    element.dispatchEvent(event)
  })
  await expect(page.getByRole("listitem").filter({ hasText: "pasted.txt" })).toBeVisible()
  await expect(page.getByTestId("pasted")).toHaveText("1")
})

test("on a page that runs from right to left, names and percentages read as they are", async ({ page }) => {
  await open(page, { ...scene, demo: "rtl" })
  await page.locator("input[type=file]").setInputFiles([text("harbour wall.txt")])
  await server(page, "harbour wall.txt", "onProgress", 0.42)
  const row = page.getByRole("listitem")
  const lefts = (what: string) => row.locator(what).evaluateAll((all) => all.map((e) => e.getBoundingClientRect().left))
  // The beginning of the name before its end, the tens before the ones before the sign.
  for (const line of [await lefts("[title] > [aria-hidden]"), await lefts("[aria-hidden].tabular-nums > span")]) {
    expect(line.length).toBeGreaterThan(1)
    expect([...line].sort((a, b) => a - b)).toEqual(line)
  }
})

test("an upload that fails on the spot is shown like any other, and none is sent twice", async ({ page }) => {
  await open(page, { ...scene, demo: "form" })
  await page.locator("input[type=file]").setInputFiles([text("throw 1.txt"), text("throw 2.txt"), text("throw 3.txt"), text("then.txt")])
  await expect(page.getByRole("listitem").filter({ hasText: "Not signed in" })).toHaveCount(3)
  await expect(page.getByText("3 of 5 uploaded")).toHaveCount(0)
  await expect(page.getByText("2 of 5 uploaded")).toBeVisible()
  await expect(page.getByTestId("calls")).toHaveText("throw 1.txt,throw 2.txt,throw 3.txt,then.txt")
})
`;export{e as default};
