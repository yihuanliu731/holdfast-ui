// The website as it will be published: built once per worker, then served as
// static files under its sub-path.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import { createServer, type Server } from "node:http"
import path from "node:path"
import { expect, expectAxeClean, expectNoOverflow, test } from "../helpers"

const root = path.resolve(import.meta.dirname, "../..")
const base = "/holdfast-ui/"
const components = fs.readdirSync(path.join(root, "registry")).filter((n) => n !== "lib" && fs.existsSync(path.join(root, "registry", n, "meta.ts")))
const paths = ["", "components/", ...components.flatMap((n) => [`components/${n}/`, `components/${n}/preview/`]), "standard/", "skill/", "updates/", "theme/", "layouts/"]
const pages = [...paths, ...paths.map((p) => `zh/${p}`)]

let out = ""
let server: Server
let origin = ""
const url = (page = "") => origin + base + page
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]))
const fileFor = (pathname: string) => path.join(out, decodeURIComponent(pathname.slice(base.length)), pathname.endsWith("/") ? "index.html" : "")

async function locked(work: () => void) {
  const lock = path.join(root, "test-results/.site-build")
  fs.mkdirSync(path.dirname(lock), { recursive: true })
  for (;;) {
    try {
      fs.mkdirSync(lock)
      break
    } catch {
      // A lock older than any build was left by a run that was killed.
      if (Date.now() - (fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? Date.now()) > 90_000) fs.rmSync(lock, { recursive: true, force: true })
      await new Promise((done) => setTimeout(done, 500))
    }
  }
  try {
    work()
  } finally {
    fs.rmSync(lock, { recursive: true, force: true })
  }
}

test.beforeAll(async ({}, info) => {
  test.setTimeout(120_000)
  out = path.join(root, `test-results/site-${process.env.HF_PORT ?? ""}-${info.workerIndex}`)
  // The generator writes into the source tree, so two workers must not run it at once.
  await locked(() => {
    const options = { cwd: root, env: { ...process.env, SITE_OUT: out, NODE_ENV: "production" }, stdio: "pipe" as const }
    execFileSync("node", ["scripts/gen.mjs"], options)
    execFileSync("npx", ["vite", "build", "--config", "site/vite.config.ts", "--logLevel", "warn"], options)
  })
  const types: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".md": "text/markdown; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".json": "application/json" }
  server = createServer((request, response) => {
    const { pathname } = new URL(request.url!, "http://x")
    const file = pathname.startsWith(base) ? fileFor(pathname) : ""
    const found = file !== "" && fs.existsSync(file) && fs.statSync(file).isFile()
    response.writeHead(found ? 200 : 404, { "content-type": types[path.extname(found ? file : ".html")] ?? "application/octet-stream" })
    response.end(fs.readFileSync(found ? file : path.join(out, "404.html")))
  })
  await new Promise<void>((done) => server.listen(0, done))
  origin = `http://localhost:${(server.address() as { port: number }).port}`
})
test.afterAll(() => void server?.close())

// In four parts: at half a second a page, all of them in one go is longer than a test should be.
for (const part of [0, 1, 2, 3]) test(`every page answers, and hydrates without a complaint: part ${part + 1} of 4`, async ({ page }) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(`${page.url()} ${e.message}`))
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()} ${m.text()}`))
  for (const p of pages.filter((_, i) => i % 4 === part)) {
    const response = await page.goto(url(p))
    // Leaving before the scripts have arrived reads as a failed import in WebKit.
    await page.waitForLoadState("networkidle")
    expect(response!.status(), p).toBe(200)
    await expect(page.locator("h1"), p).toHaveCount(1)
  }
  expect(errors).toEqual([])
})

test("has no link or file reference that leads nowhere", () => {
  const broken: string[] = []
  for (const file of files(out).filter((f) => f.endsWith(".html"))) {
    const html = fs.readFileSync(file, "utf8").replace(/<pre[\s\S]*?<\/pre>/g, "")
    for (const [, link] of html.matchAll(/<(?:a|link|script|iframe|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
      // `#/…` are the made-up pages of the sample site inside a layout preview.
      if (/^(https?:|data:|mailto:|#\/)/.test(link)) continue
      const here = new URL(base + path.relative(out, file).replace(/index\.html$/, ""), "http://x")
      const target = new URL(link.replace(/&amp;/g, "&"), here)
      const to = fileFor(target.pathname)
      const found = target.pathname.startsWith(base) && fs.existsSync(to)
      if (!found || (target.hash && !fs.readFileSync(to, "utf8").includes(`id="${target.hash.slice(1)}"`))) broken.push(`${path.relative(out, file)} -> ${link}`)
    }
  }
  expect(broken).toEqual([])
})

test("the first screen has every Chinese character it says in its own face", () => {
  // The font only holds the characters in this list. After a new line: scripts/heading-font.py
  const known = fs.readFileSync(path.join(root, "site/src/fonts/headings.txt"), "utf8"), missing = new Set<string>(), play = path.join(root, "site/src/home/play")
  for (const file of fs.readdirSync(play).filter((f) => f.endsWith(".tsx"))) for (const char of fs.readFileSync(path.join(play, file), "utf8")) if (char >= "\u2e80" && !known.includes(char)) missing.add(char)
  expect([...missing].join("")).toBe("")
})

test("a page that did not get one of its files asks again, and comes to life", async ({ page }) => {
  let refused = 0
  await page.route(/\/assets\/kit-[^/]+\.js$/, (route) => (refused++ < 1 ? route.fulfill({ status: 429 }) : route.continue()))
  await page.goto(url("layouts/"))
  await expect.poll(() => page.evaluate(() => window.hfUp === true).catch(() => false), { timeout: 15_000 }).toBe(true)
  expect(refused).toBeGreaterThan(1)
})

test("the layouts are shown one at a time, and each can be used", async ({ page }) => {
  await page.goto(url("layouts/"))
  await expect(page.locator("iframe")).toHaveCount(1)
  const frame = page.frameLocator("iframe")
  await expect(frame.getByText("Revenue").first()).toBeVisible({ timeout: 15_000 })
  await page.getByText("List page", { exact: true }).first().click()
  await expect(page).toHaveURL(/#page-list$/)
  await expect(page.locator("iframe")).toHaveCount(1)
  await expect(frame.getByRole("heading", { name: "Projects" })).toBeVisible({ timeout: 15_000 })
})

test("never prints the bare npm command anyone could squat", () => {
  const found = files(out).filter((f) => /\.(html|js|css|json|md|txt)$/.test(f) && /npx\s+holdfast-ui/.test(fs.readFileSync(f, "utf8")))
  expect(found).toEqual([])
})

test("can be read with JavaScript turned off, in both languages", async ({ browser }) => {
  test.setTimeout(120_000)
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  for (const p of pages.filter((p) => !p.includes("preview/"))) {
    await page.goto(url(p))
    await expect(page.locator("main h1"), p).toBeVisible()
    expect((await page.locator("main").innerText()).length, p).toBeGreaterThan(80)
    expect(await page.locator("html").getAttribute("lang"), p).toBe(p.startsWith("zh/") ? "zh-CN" : "en")
  }
  if (components.includes("async-button")) {
    await page.goto(url("components/async-button/"))
    await expect(page.getByRole("region", { name: "async-button component.tsx" })).toContainText("export function AsyncButton")
  }
  await context.close()
})

for (const p of pages) {
  test(`axe finds nothing and nothing overflows 390 px: /${p}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    for (const dark of [0, 1]) {
      await page.goto(url(`${p}?dark=${dark}`))
      await page.waitForLoadState("networkidle")
      await expectNoOverflow(page)
      await expectAxeClean(page)
    }
  })
}

test("the merged source stays readable when opened", async ({ page }) => {
  for (const dark of [0, 1]) {
    await page.goto(url(`?dark=${dark}`))
    await page.getByText("Read the merged file").click()
    await expect(page.locator("[data-from=mine]").first()).toContainText("rounded-xl")
    await expectAxeClean(page)
  }
})

for (const [locale, look, update, yours] of [["", "See the components", "Update", "Yours"], ["zh/", "看组件", "收更新", "你改的"]] as const) {
  test(`the first phone screen says what it is, and an update leaves the button that is yours alone: /${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(url(locale))
    for (const target of [page.locator("h1"), page.locator("main").getByRole("link", { name: look }), page.getByRole("button", { name: yours }).first()]) await expect(target).toBeInViewport({ ratio: 0.9 })
    const mine = page.getByRole("button", { name: yours }).first(), before = await mine.evaluate((e) => getComputedStyle(e).backgroundColor)
    await page.getByRole("button", { name: update }).first().focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("button", { name: update }).first()).toHaveAttribute("aria-busy", "true")
    expect(await mine.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(before)
  })
}

test("the project list on the home page keeps its rows when a refresh fails, and recovers", async ({ page }) => {
  await page.goto(url())
  const row = page.getByRole("listitem").filter({ hasText: "Harbour site" }).filter({ hasText: "8,039" })
  await expect(row).toBeVisible()
  await page.getByRole("button", { name: "Make it fail" }).click()
  const retry = page.getByRole("button", { name: "Try again" })
  await expect(retry).toBeVisible()
  await expect(row).toBeVisible()
  await retry.click()
  await expect(retry).toHaveCount(0)
})

test("the first Tab offers a way past the header", async ({ page, browserName }) => {
  await page.goto(url("standard/"))
  // Safari leaves links out of the Tab order unless Option is held.
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab")
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("main")).toBeFocused()
})

test("a component is found by what it is for, in either language, and by its name", async ({ page }) => {
  await page.goto(url("zh/components/"))
  const field = page.getByRole("combobox", { name: "搜组件" }), cards = page.locator("main li h3")
  const all = await cards.count()
  await field.fill("date range")
  await expect(cards).toHaveText(["日期区间"])
  await field.fill("删除")
  await expect.poll(() => cards.count()).toBeGreaterThan(1)
  expect(await cards.count()).toBeLessThan(all)
  await field.fill("qqqq")
  await expect(page.getByRole("heading", { name: "没有找到" })).toBeVisible()
  await field.fill("")
  await expect(cards).toHaveCount(all)
})

test("the list beside a component begins where that component stands", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(url("components/usage-meter/"))
  await expect(page.getByRole("navigation", { name: "Components" }).locator("[aria-current=page]")).toBeInViewport()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test("every page has the same bar, and the dark switch in it holds on the next page", async ({ page }) => {
  await page.goto(url())
  const links = () => page.getByRole("banner").getByRole("link").allTextContents()
  const first = await links()
  await page.getByRole("switch", { name: "Dark theme" }).click()
  await page.goto(url("standard/"))
  expect(await links()).toEqual(first)
  await expect(page.getByRole("switch", { name: "Dark theme" })).toBeChecked()
  await expect(page.locator("html")).toHaveClass(/dark/)
})

test("knobs change the code and the address, and the address brings them back", async ({ page }) => {
  test.skip(!components.includes("async-button"))
  await page.goto(url("components/async-button/"))
  const code = page.getByRole("region", { name: "Code for this example" })
  const choose = async (knob: string, option: string) => {
    await page.getByRole("combobox", { name: knob }).click()
    await page.getByRole("option", { name: option, exact: true }).click()
  }
  await choose("Size", "touch")
  await choose("Outcome", "failure")
  await expect(code).toContainText('<AsyncButton size="touch" action=')
  await expect(code).toContainText('// outcome="failure"')
  await expect(page).toHaveURL(/size=touch/)
  await page.reload()
  await expect(page.getByRole("combobox", { name: "Size" })).toContainText("touch")
  await expect(code).toContainText('size="touch"')
})

test("the 320 px preview is a real narrow window with the same settings", async ({ page }) => {
  test.skip(!components.includes("async-button"))
  await page.goto(url("components/async-button/?size=touch&narrow=1"))
  const frame = page.frameLocator("iframe")
  await expect(frame.getByRole("button", { name: "Save changes" })).toBeVisible()
  expect(await frame.locator("html").evaluate((e) => e.clientWidth)).toBeLessThanOrEqual(320)
})

test("a chosen theme colour recolours the page and is checked for contrast", async ({ page }) => {
  await page.goto(url("theme/"))
  const primary = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim())
  const before = await primary()
  await page.getByLabel("Hex value").fill("#7a3e9d")
  await expect.poll(primary).not.toBe(before)
  await expect(page.getByText("too low")).toHaveCount(0)
})

test("copies a whole component page as Markdown", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium" || !components.includes("async-button"), "only Chromium lets a test read the clipboard")
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto(url("components/async-button/"))
  await page.getByRole("button", { name: "Copy as Markdown" }).click()
  const text = await page.evaluate(() => navigator.clipboard.readText())
  for (const part of ["# Async button (`async-button`)", "npx shadcn@latest add @holdfast-ui/async-button", "| `action` |", "export function AsyncButton"]) expect(text).toContain(part)
})

test("hands an AI everything it needs to add a component, in one press", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium" || !components.includes("async-button"), "only Chromium lets a test read the clipboard")
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto(url("zh/components/async-button/"))
  await page.getByRole("button", { name: "复制给 AI" }).click()
  const text = await page.evaluate(() => navigator.clipboard.readText())
  for (const part of ["/zh/c/async-button.md", "add @holdfast-ui/async-button", "先问我"]) expect(text).toContain(part)
  expect(fs.existsSync(path.join(out, "zh/c/async-button.md"))).toBe(true)
})

test("the scenes on the components page play without taking the keyboard, and rest when motion is reduced", async ({ page }) => {
  await page.goto(url("components/"))
  const scene = page.locator("[inert]").filter({ has: page.locator("[data-one]") })
  await scene.scrollIntoViewIfNeeded()
  const at = await page.evaluate(() => window.scrollY)
  await expect(scene.locator("[data-status=pending]").first()).toBeAttached({ timeout: 8000 })
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY")
  expect(await page.evaluate(() => window.scrollY)).toBe(at)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.reload()
  await scene.scrollIntoViewIfNeeded()
  await page.waitForTimeout(2500)
  await expect(scene.locator("[data-status=pending]")).toHaveCount(0)
})

test("DESIGN.md can be read, copied and saved where it is offered", async ({ page }) => {
  await page.goto(url("standard/"))
  await page.getByRole("button", { name: "Read it as one file" }).click()
  const sheet = page.getByRole("dialog", { name: "DESIGN.md" })
  await expect(sheet.getByText(/^# Design standard/)).toBeVisible()
  await expect(sheet.getByRole("button", { name: "Copy all of it" })).toBeVisible()
  const [saved] = await Promise.all([page.waitForEvent("download"), sheet.getByRole("button", { name: "Save the file" }).click()])
  expect(saved.suggestedFilename()).toBe("DESIGN.md")
  await page.keyboard.press("Escape")
  await expect(sheet).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Read it as one file" })).toBeFocused()
})
