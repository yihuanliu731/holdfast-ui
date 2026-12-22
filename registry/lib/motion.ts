/**
 * One place for timing. Press 100–160 ms, small popups 150–250 ms, dialogs
 * 200–500 ms, and leaving is always faster than arriving. Every string turns
 * movement off when the system asks for reduced motion.
 */
export const motion = {
  press: "transition-[transform,background-color,color] duration-120 active:not-aria-disabled:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
  popup: "data-open:duration-180 data-closed:duration-130 motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none motion-reduce:transition-none",
  dialog: "data-open:duration-240 data-closed:duration-160 motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none motion-reduce:transition-none",
  fade: "transition-opacity duration-150 motion-reduce:transition-none",
} as const

/** 44 px targets on touch screens, without changing the size on desktop. */
export const touch = "pointer-coarse:min-h-11 pointer-coarse:min-w-11"
