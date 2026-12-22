"use client"

import * as React from "react"

export interface VisibleArea {
  top: number
  height: number
}

/**
 * The part of the page that is really visible. On phones the on-screen keyboard
 * shrinks it, while `position: fixed` keeps using the full page. Returns `null`
 * while nothing covers the page, so the caller can leave its layout alone.
 */
export function useVisualViewport(enabled: boolean): VisibleArea | null {
  const [area, setArea] = React.useState<VisibleArea | null>(null)
  React.useEffect(() => {
    const viewport = window.visualViewport
    if (!enabled || !viewport) return
    let frame = 0
    const read = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const covered = viewport.scale === 1 && window.innerHeight - viewport.height > 80
        setArea(covered ? { top: Math.round(viewport.offsetTop), height: Math.round(viewport.height) } : null)
      })
    }
    read()
    viewport.addEventListener("resize", read)
    viewport.addEventListener("scroll", read)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener("resize", read)
      viewport.removeEventListener("scroll", read)
      setArea(null)
    }
  }, [enabled])
  return area
}
