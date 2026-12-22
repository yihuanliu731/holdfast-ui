# The standard

Version 0.1.0. Rules marked "checked" are counted by `audit`. The others need eyes.

## Colour

- **C1** (checked) Use the named variables only: `bg-card`, `text-muted-foreground`, `border`, `text-destructive`. Never a hex value or a palette class such as `gray-500`.
  Good: `<p className="text-muted-foreground">` Bad: `<p className="text-gray-500">`
- **C2** The accent (`primary`) is for the main action, the current selection, links and focus. Nothing else.
- **C3** One main button per screen. The rest are `outline`, `secondary` or `ghost`.
- **C4** Status is never colour alone. Use `status-tag`, or put an icon or a word next to it.

## Type

- **T1** (checked) Six sizes: `text-xs` 12, `text-sm` 14, `text-base` 16, `text-xl` 20, `text-2xl` 24, `text-3xl` 30.
  Good: `text-sm` Bad: `text-[13px]`
- **T2** Page title `text-2xl font-semibold`. Section title `text-base font-semibold`. Card title `text-sm font-medium`. Body and controls `text-sm`. Notes `text-xs text-muted-foreground`.
- **T3** Numbers that line up or change use `tabular-nums`, and are right-aligned in tables.

## Space and layout

- **S1** (checked) Spacing comes from the scale: 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16. No `p-[13px]`.
  Good: `gap-4 p-6` Bad: `gap-[15px] p-[22px]`
- **S2** Page padding `p-4` on phones, `sm:p-6` from there, `lg:p-8` on wide screens. Sections `gap-6`, items inside a section `gap-3` or `gap-4`. Rows of a form `gap-1`, because `form-row` already keeps a line free for its message.
- **S3** Width by purpose: forms `max-w-2xl`, details `max-w-4xl`, lists `max-w-6xl`.
- **S4** Everything works at 320 px without sideways scrolling. Tables scroll inside their own box or become cards.

## Shape and depth

- **P1** (checked) Controls `rounded-lg`, cards and dialogs `rounded-xl`, `rounded-full` only for tags and avatars.
  Good: `rounded-lg` Bad: `rounded-[7px]`
- **P2** Only things that float (menus, dialogs, toasts) have a shadow. Cards have a border.
- **P3** Control heights: `h-7` compact, `h-8` normal, `h-9` large. On touch screens 44 px, which `holdfast-touch.css` takes care of.
- **P4** Icons from lucide, 16 px inside controls, 20 px alone.

## Controls and access

- **A1** (checked) Use the parts. No hand-made `<button>`, `<input>`, `<select>` or `<textarea>` in pages.
  Good: `<Button>Save</Button>` Bad: `<button className="rounded bg-blue-600">Save</button>`
- **A2** (checked) Never build an overlay. Dialog, sheet, popover, menu and `adaptive-dialog` handle focus and Escape.
  Good: `<AdaptiveDialog>` Bad: `<div className="fixed inset-0">`
- **A3** (checked) No `window.confirm`, `alert` or `prompt`. Use `confirm`, a toast, or a dialog.
  Good: `await confirm({ … })` Bad: `window.confirm("Sure?")`
- **A4** (checked) Anything that can be clicked is a button or a link, and has a name. Icon buttons need `aria-label`.
  Good: `<Button size="icon" aria-label="Edit">` Bad: `<div onClick={edit}>`
- **A5** (checked) Keep the focus ring. If you remove the outline, add a `focus-visible` style.
  Good: `outline-none focus-visible:ring-3` Bad: `outline-none`
- **A6** The whole task can be done with the keyboard, and focus never falls back to the top of the page.

## States

- **X1** Everything that loads has four faces: loading, empty, failed with a retry, and ready. Use `data-view`.
- **X2** No placeholder in the first 400 ms. After 3 seconds, say what is being waited for.
- **X3** Refreshing keeps the old data on screen. A failed refresh adds a note, it does not clear the page.
- **X4** A button that starts work shows working, done and failed itself, and cannot run twice. Use `async-button`.
- **X5** Before something is lost for good, ask, and list what will be lost. Use `confirm`.
- **X6** After an action that worked, say so once, where it happened or in a toast. Never both.

## Motion

- **M1** (checked) Press 100–160 ms, menus 150–250 ms, dialogs 200–500 ms. Nothing longer. Leaving is faster than arriving.
  Good: `duration-150` Bad: `duration-1000`
- **M2** (checked) Name what changes. No `transition-all`.
  Good: `transition-colors` Bad: `transition-all`
- **M3** Movement stops when the system asks for reduced motion. Add `motion-reduce:` to anything that moves.

## Words

- **W1** A button says what it does: “Delete project”, not “OK”.
  Good: `Delete project` Bad: `OK`
- **W2** An error says what happened and what to do now, in the reader’s words.
  Good: `The list did not load. Try again.` Bad: `Error 500`
- **W3** An empty page says what will appear here and offers the first step.
- **W4** No exclamation marks, no “please”, no “successfully”.
