// Looks at components from close up: node tests/shoot.mjs my-shots.mjs [out folder]
// The file exports `default async ({ open, snap, film, strip, both }) => {}`. See CONTRIBUTING.md.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "@playwright/test"

const [file, out = "test-results/shots"] = process.argv.slice(2)
const port = Number(process.env.HF_PORT ?? 5180)
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const settle = (page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.playState !== "paused" && a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => {}))))
const save = (name, png) => { fs.writeFileSync(path.join(out, `${name}.png`), png); console.log(`${name}.png`) }

/** Several pictures next to each other on one sheet. */
async function sheet(name, pictures, cols, notes = []) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
  await page.setContent(`<!doctype html><body style="margin:0;background:#f0f;display:grid;gap:6px;grid-template-columns:repeat(${cols},1fr);width:1600px">${pictures.map((p, i) => `<div style="position:relative"><img style="display:block;width:100%" src="data:image/png;base64,${p.toString("base64")}"><b style="position:absolute;top:0;left:0;background:#f0f;color:#fff;font:11px sans-serif;padding:1px 4px">${notes[i] ?? i}</b></div>`).join("")}</body>`)
  await page.waitForFunction(() => [...document.images].every((i) => i.complete))
  save(name, await page.locator("body").screenshot())
  await page.close()
}

/** What to photograph: a selector, a locator, a box, or the main area. `pad` px around it. */
async function frame(page, what = "main", pad = 16) {
  const box = typeof what === "object" && "width" in what ? what : await (typeof what === "string" ? page.locator(what).first() : what).boundingBox()
  const { width, height } = page.viewportSize()
  const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad)
  return { x, y, width: Math.min(width - x, box.width + pad * 2), height: Math.min(height - y, box.height + pad * 2) }
}

async function open({ c, demo = "normal", dark, locale = "zh", width = 900, height = 700, stage, reduced, touch, scale = 2, accent } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: reduced ? "reduce" : "no-preference", ...(touch && { hasTouch: true, isMobile: true }) })
  const page = await context.newPage()
  page.on("pageerror", (e) => console.log(`  page error: ${e.message.slice(0, 300)}`))
  page.on("console", (m) => m.type() === "error" && console.log(`  console: ${m.text().slice(0, 300)}`))
  await page.goto(`http://localhost:${port}/?${new URLSearchParams({ c, demo, locale, ...(dark && { dark: "1" }), ...(stage && { stage: String(stage === true ? 1 : stage) }), ...(accent && { accent }) })}`)
  await page.locator("main").waitFor()
  await page.evaluate(() => document.fonts.ready)
  await wait(250)
  return page
}

const tools = {
  browser, wait, settle, open, sheet,
  /** One picture. */
  async snap(page, name, what, pad) { save(name, await page.screenshot({ clip: await frame(page, what, pad) })) },
  /** The same scene in light and dark, side by side. `act(page)` brings it into the state to look at. */
  async both(name, scene, act = async () => {}, what, pad) {
    const pictures = []
    for (const dark of [false, true]) {
      const page = await open({ ...scene, dark })
      await act(page)
      await settle(page)
      pictures.push(await page.screenshot({ clip: await frame(page, what, pad) }))
      await page.context().close()
    }
    await sheet(name, pictures, 2, ["light", "dark"])
  },
  /** One change, frame by frame: every CSS animation runs at `rate`, a picture every `step` ms of its own time. */
  async film(page, name, act, { n = 8, step = 60, rate = 0.1, what, pad, cols = 4 } = {}) {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send("Animation.enable")
    const clip = await frame(page, what, pad)
    await cdp.send("Animation.setPlaybackRate", { playbackRate: rate })
    const doing = act(page)
    const start = Date.now(), pictures = []
    for (let i = 0; i < n; i++) {
      const left = (i * step) / rate - (Date.now() - start)
      if (left > 0) await wait(left)
      pictures.push(await page.screenshot({ clip }))
    }
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 })
    await doing
    await sheet(name, pictures, cols, pictures.map((_, i) => `${i * step} ms`))
  },
  /** Steps taken by hand: a picture after each of `steps`, for drags and for what runs by itself. */
  async strip(page, name, steps, { what, pad, cols = 4 } = {}) {
    const clip = await frame(page, what, pad), pictures = []
    for (const step of steps) {
      await step(page)
      pictures.push(await page.screenshot({ clip }))
    }
    await sheet(name, pictures, cols)
  },
}
try {
  await (await import(pathToFileURL(path.resolve(file)))).default(tools)
} finally {
  await browser.close()
}
