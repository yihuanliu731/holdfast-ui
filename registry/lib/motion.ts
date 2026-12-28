/**
 * One place for timing. Press 100–160 ms, small popups 150–250 ms, dialogs and
 * changes in place 200–500 ms, and leaving is always faster than arriving. What
 * arrives lands like a spring. Every string turns movement off when the system
 * asks for reduced motion.
 */
export const motion = {
  press: "transition-[transform,background-color,color] duration-120 active:not-aria-disabled:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
  popup: "data-open:ease-hf-glide data-open:duration-180 data-closed:duration-130 motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none motion-reduce:transition-none",
  dialog: "data-open:ease-hf-glide data-open:duration-320 data-closed:duration-160 motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none motion-reduce:transition-none",
  fade: "transition-opacity duration-150 motion-reduce:transition-none",
  /** A light passing over whatever is being worked on. The text keeps its colour, so it stays readable. */
  // holdfast-ui-ignore H1: a mask has no colour, only how much of the text it lets through
  shimmer: "animate-hf-sheen [mask-image:linear-gradient(100deg,black_35%,rgb(0_0_0/0.45)_50%,black_65%)] [mask-size:200%_100%] motion-reduce:animate-none motion-reduce:[mask-image:none]",
} as const

/** 44 px targets on touch screens, without changing the size on desktop. */
export const touch = "pointer-coarse:min-h-11 pointer-coarse:min-w-11"

/** The curves of `animate-hf-*`, for movement that is measured at run time. Made from springs; `glide` never goes past its end. */
export const ease = {
  spring: "linear(0, 0.036, 0.125, 0.242, 0.371, 0.498, 0.616, 0.72, 0.807, 0.878, 0.933, 0.974, 1.003, 1.021, 1.032, 1.037, 1.038, 1.036, 1.033, 1.028, 1.023, 1.018, 1.014, 1.01, 1.007, 1.004, 1.002, 1.001, 1)",
  glide: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const
