"use client"

import * as React from "react"

/**
 * Runs async work where only the newest call counts. Starting a new one aborts
 * the previous signal, and a late answer from an old call returns `undefined`
 * instead of overwriting the new one.
 */
export function useLatestRequest() {
  const current = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => current.current?.abort(), [])

  const run = React.useCallback(async <T,>(work: (signal: AbortSignal) => Promise<T>): Promise<{ value: T } | undefined> => {
    current.current?.abort()
    const controller = new AbortController()
    current.current = controller
    try {
      const value = await work(controller.signal)
      return controller.signal.aborted ? undefined : { value }
    } catch (error) {
      if (controller.signal.aborted) return undefined
      throw error
    }
  }, [])

  const cancel = React.useCallback(() => current.current?.abort(), [])
  return { run, cancel }
}
