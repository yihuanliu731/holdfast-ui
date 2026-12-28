/**
 * What the bigger components are made of: a tray, and on it a raised sheet. What is
 * read lies on the sheet, what is pressed stays on the tray. The corners fit into each
 * other: the sheet's are the tray's, less the 4 px between them.
 */
export const surface = {
  tray: "gap-0 bg-secondary p-1 ring-foreground/8 dark:bg-background",
  sheet: "relative flex min-w-0 flex-col gap-3 rounded-lg bg-card p-3 shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10",
  /** The row of buttons below the sheet. */
  controls: "flex flex-wrap items-center gap-2 px-3 py-2.5",
} as const
