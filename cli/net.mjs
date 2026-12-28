// One component is made of a dozen small files, and one that does not arrive would stop all of it.
// So every request is made again when the connection drops, and ours also from a second address.
export const SITE = (process.env.HOLDFAST_UI_SITE ?? "https://holdfast.yihuanliu.com").replace(/\/$/, "")
/** The same files, straight from GitHub. For as long as somebody else's network or our domain has a bad day. */
const MIRROR = process.env.HOLDFAST_UI_SITE ? process.env.HOLDFAST_UI_MIRROR : "https://yihuanliu731.github.io/holdfast-ui"
const TRIES = 8, AT_ONCE = 6, LONGEST = 12_000

let running = 0
const line = []
async function inTurn(work) {
  if (running >= AT_ONCE) await new Promise((go) => line.push(go))
  running++
  try { return await work() } finally { running--; line.shift()?.() }
}
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

export function sturdy(real) {
  return async (input, init) => {
    const url = String(input?.url ?? input), method = init?.method ?? input?.method ?? "GET"
    if (method !== "GET" || !/^https?:/.test(url)) return real(input, init)
    const ways = MIRROR && url.startsWith(`${SITE}/`) ? [url, MIRROR + url.slice(SITE.length)] : [url], theirs = init?.signal ?? input?.signal, without = new Set()
    // A no is an answer, and does not count as a try that failed.
    for (let i = 0; ; ) {
      // An address that said no is not asked again, but the other one is: a copy may be behind, or on the move.
      const open = ways.filter((way) => !without.has(way)), way = open[i % open.length]
      try {
        const answer = await inTurn(async () => {
          const answer = await real(way, { ...init, ...(input?.headers && !init?.headers && { headers: input.headers }), signal: AbortSignal.any([AbortSignal.timeout(LONGEST), ...(theirs ? [theirs] : [])]) })
          if ((answer.status >= 500 || answer.status === 429) && i < TRIES - 1) throw new Error(`answered ${answer.status}`)
          // Read here: a connection can also drop in the middle of a file.
          const body = [204, 205, 304].includes(answer.status) ? null : await answer.arrayBuffer(), whole = new Response(body, { status: answer.status, statusText: answer.statusText, headers: answer.headers })
          Object.defineProperty(whole, "url", { value: url })
          return whole
        })
        if (answer.status !== 404 || open.length === 1) return answer
        without.add(way)
      } catch (error) {
        // Without any network at all there is nothing to wait for.
        const nowhere = /ENOTFOUND|EAI_AGAIN/.test(`${error?.cause?.code}`)
        if (theirs?.aborted || i >= (nowhere ? ways.length : TRIES - 1)) throw error
        await pause(200 * 1.6 ** i++ + Math.random() * 200)
      }
    }
  }
}
