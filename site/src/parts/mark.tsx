import * as React from "react"

/** The face of the one who holds on: a dome, a tuft, two eyes, and no intention of letting go. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <path d="M15 7C11 2.500 16 -0.500 19.500 1.800" stroke="var(--vi)" strokeWidth="2.600" strokeLinecap="round" fill="none" />
      <path d="M1.500 27C0.500 13 6 5 16 5s15.500 8 14.500 22c-.2 2.700-1.700 4-3.700 4s-3.100-1-3.600-2.600c-.6 1.600-1.800 2.600-3.700 2.600s-3-1-3.500-2.600C15.500 30 14.300 31 12.500 31s-3.100-1-3.700-2.600C8.300 30 7.200 31 5.200 31s-3.500-1.300-3.700-4z" fill="var(--vi)" />
      <circle cx="10.300" cy="16.500" r="5.500" fill="var(--snow)" /><circle cx="21.700" cy="16" r="5.500" fill="var(--snow)" />
      <circle cx="12" cy="17.700" r="2.900" fill="var(--jet)" /><circle cx="23.400" cy="17.200" r="2.900" fill="var(--jet)" />
      <path d="M4.800 15.200A5.500 5.500 0 0 1 15.700 15.800Z" fill="var(--vi2)" /><path d="M16.300 15.600A5.500 5.500 0 0 1 26.800 13.800Z" fill="var(--vi2)" />
    </svg>
  )
}
