/**
 * Stand-in for the real backend. Everything lives in memory.
 * To try things out locally: `?delay=3000`, `?fail=read`, `?fail=write`, `?fail=listOrders`, `?empty=1`.
 * The same options can be set at runtime on `window.__mock`.
 */
export interface MockOptions {
  delay?: number
  fail?: string[]
  empty?: boolean
}

declare global {
  interface Window {
    __mock?: MockOptions
    __mockLog?: { name: string; kind: "read" | "write"; ok: boolean | null }[]
  }
}

const query = new URLSearchParams(location.search)

function options(): Required<MockOptions> {
  return {
    delay: Number(query.get("delay") ?? 400),
    fail: query.get("fail")?.split(",") ?? [],
    empty: query.has("empty"),
    ...window.__mock,
  }
}

function call<T>(name: string, kind: "read" | "write", run: () => T, weight: number): Promise<T> {
  const entry = { name, kind, ok: null as boolean | null }
  ;(window.__mockLog ??= []).push(entry)
  const { delay } = options()
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const { fail, empty } = options()
      try {
        if (fail.includes(name) || fail.includes(kind) || fail.includes("*")) throw new Error("网络异常，请稍后再试")
        const value = run()
        entry.ok = true
        resolve(structuredClone(empty && kind === "read" && Array.isArray(value) ? ([] as T) : value))
      } catch (error) {
        entry.ok = false
        reject(error)
      }
    }, delay * weight)
  })
}

/** `weight` makes an operation slower than usual. */
export const read = <T>(name: string, run: () => T, weight = 1) => call(name, "read", run, weight)
export const write = <T>(name: string, run: () => T, weight = 1) => call(name, "write", run, weight)
