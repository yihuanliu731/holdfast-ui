import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

export { expect, test }
export interface Scene { c: string; demo?: string; dark?: boolean; accent?: string; locale?: "en" | "zh"; width?: number; height?: number; reduced?: boolean }

/** Opens one scene of one component in the test bench. */
export async function open(page: Page, { c, demo = "normal", dark, accent, locale, width, height, reduced }: Scene) {
  if (width || height) await page.setViewportSize({ width: width ?? 1200, height: height ?? 800 })
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" })
  const query = new URLSearchParams({ c, demo, ...(dark && { dark: "1" }), ...(accent && { accent }), ...(locale && { locale }) })
  await page.goto(`/?${query}`)
  await page.locator("main").waitFor()
}

/** Waits for everything that is still arriving. Half-faded text and half-grown buttons measure wrong. */
export async function settled(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.playState !== "paused" && a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => {}))))
}

/** The keyboard user is still somewhere, not back at the top of the page. */
export async function expectFocusKept(page: Page) {
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName ?? "BODY")).not.toBe("BODY")
}

export async function expectNoOverflow(page: Page) {
  await settled(page)
  const wide = await page.evaluate(() => {
    const limit = document.documentElement.clientWidth
    if (document.documentElement.scrollWidth <= limit) return []
    return [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > limit + 1).slice(-3).map((e) => e.outerHTML.slice(0, 120))
  })
  expect(wide).toEqual([])
}

export async function expectAxeClean(page: Page) {
  let found: string[] = []
  // A page that works by itself changes while it is being read, and a colour on its way to another
  // is no finding. What is still wrong after coming to rest three times is.
  for (let look = 0; look < 3; look++) {
    await settled(page)
    // A framed page is a page of its own, and is checked on its own address.
    // Base UI's focus guards are nameless buttons in WebKit, on purpose.
    const { violations } = await new AxeBuilder({ page }).exclude("[data-base-ui-focus-guard]").exclude("iframe").disableRules(["region", "page-has-heading-one"]).analyze()
    found = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "")).slice(0, 3).join(" | ")}`)
    if (!violations.some((v) => v.id === "color-contrast")) break
    await page.waitForTimeout(400)
  }
  expect(found).toEqual([])
}

/** Everything that can be pressed is at least 44 by 44, counting a label around it. */
export async function expectBigTargets(page: Page) {
  await settled(page)
  const small = await page.evaluate(() => {
    const seen = [...document.querySelectorAll<HTMLElement>("button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=option], [role=menuitem], [role=tab]")]
    return seen.filter((e) => {
      const box = (e.closest("label") ?? e).getBoundingClientRect(), style = getComputedStyle(e)
      if (!box.width || style.visibility === "hidden" || e.closest("[inert], .sr-only, [aria-hidden=true]") || box.width <= 1) return false
      const after = getComputedStyle(e, "::after"), grown = after.content !== "none" && after.position === "absolute" ? Math.max(0, -parseFloat(after.top) || 0) * 2 : 0
      return box.height + grown < 43.5 || (e.matches("button, [role=button]") && box.width + grown < 43.5)
    }).map((e) => `${e.outerHTML.slice(0, 90)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`)
  })
  expect(small).toEqual([])
}

/** Longest running time, in whole ms, of anything that moves or scales right now. */
export async function movingTime(target: Page | Locator) {
  const read = () => {
    let longest = 0
    for (const animation of document.getAnimations()) {
      const effect = animation.effect as KeyframeEffect | null
      const moves = effect?.getKeyframes().some((k) => ["transform", "translate", "scale", "rotate", "height", "width", "top", "left"].some((p) => p in k))
      if (moves) longest = Math.max(longest, Number(effect!.getComputedTiming().duration) || 0)
    }
    // A press that was let go at once leaves a way back of a few hundredths of a millisecond.
    return Math.round(longest)
  }
  return "goto" in target ? target.evaluate(read) : target.evaluate(read)
}

/**
 * Presses the same spot several times as fast as a hand can. `locator.click()`
 * waits until a button is enabled again, which hides double submits.
 */
export async function hammer(page: Page, target: Locator, times = 5) {
  const box = (await target.boundingBox())!
  for (let i = 0; i < times; i++) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}

/**
 * From now on presses `target` again and again in the moment between an action coming to its
 * end and the screen showing it. A quick hand on a slow machine lands there; a test never does by itself.
 */
export async function pressBeforeRedraw(target: Locator) {
  await target.evaluate((element) => {
    const later = window.setTimeout
    window.setTimeout = ((run: TimerHandler, ms?: number, ...rest: unknown[]) => later(() => {
      if (typeof run === "function") run(...rest)
      let left = 30
      const press = () => { if (left-- > 0) { (element as HTMLElement).click(); queueMicrotask(press) } }
      queueMicrotask(press)
    }, ms)) as typeof window.setTimeout
  })
}

/** The accessible name, description and state, as assistive technology gets them. */
export const spoken = (target: Locator) => target.ariaSnapshot()
