"use client"

import * as React from "react"

/**
 * Speaks `message` to screen readers when it changes. Keep it mounted: a region
 * that appears together with its first message is often not announced.
 */
export function LiveRegion({ message, urgent = false }: { message: string; urgent?: boolean }) {
  return (
    <span data-slot="live-region" role={urgent ? "alert" : "status"} aria-live={urgent ? "assertive" : "polite"} aria-atomic="true" className="sr-only">
      {message}
    </span>
  )
}
