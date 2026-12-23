# Design standard

Generated from `design/`, version 0.2.0. Rules marked "checked" are counted by `holdfast-ui audit`. The others need eyes.

## Colour

- **C1** (checked) Use the named variables only: `bg-card`, `text-muted-foreground`, `border`, `text-destructive`. Never a hex value or a palette class such as `gray-500`.
  Good: `<p className="text-muted-foreground">`  Bad: `<p className="text-gray-500">`
- **C2** The accent (`primary`) is for the main action and links. The current item is a quiet `bg-accent` or `bg-muted`. Bright colour belongs to status and data, not to decoration.
  Good: `<Button>Save</Button>, <a className="text-primary">`  Bad: `<Card className="bg-primary">`
- **C3** One main button per screen. The rest are `outline`, `secondary` or `ghost`.
  Good: `<Button variant="outline">Cancel</Button> <Button>Save</Button>`  Bad: `<Button>Preview</Button> <Button>Share</Button> <Button>Save</Button>`
- **C4** Status is never colour alone. Use `status-tag`, or put an icon or a word next to it. A state keeps its tone on every page. Words take `text-warning`, dots and soft grounds the livelier `warning-vivid`.
  Good: `<StatusTag tone="danger">Overdue</StatusTag>`  Bad: `<span className="size-2 rounded-full bg-destructive" />`

## Type

- **T1** (checked) Six sizes: `text-xs` 12, `text-sm` 14, `text-base` 16, `text-xl` 20, `text-2xl` 24, `text-3xl` 30. The one headline of a landing page may go up to `text-6xl`.
  Good: `text-sm`  Bad: `text-[13px]`
- **T2** Page title `text-2xl font-semibold`. Section title `text-base font-semibold`. Card title `text-sm font-medium`. Body and controls `text-sm`. Notes `text-xs text-muted-foreground`.
  Good: `<h1 className="text-2xl font-semibold">`  Bad: `<h1 className="text-lg font-bold">`
- **T3** Numbers that line up or change use `tabular-nums`, and are right-aligned in tables. Dates and amounts go through the project’s one formatter.
  Good: `<TableCell className="text-right tabular-nums">1,284</TableCell>`  Bad: `<TableCell>1,284</TableCell>`

## Space and layout

- **S1** (checked) Spacing comes from the scale: 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16. No `p-[13px]`.
  Good: `gap-4 p-6`  Bad: `gap-[15px] p-[22px]`
- **S2** Page padding `p-4` on phones, `sm:p-6` from there, `lg:p-8` on wide screens. Sections `gap-6`, items inside a section `gap-3` or `gap-4`. Rows of a form `gap-1`, because `form-row` already keeps a line free for its message.
  Good: `<main className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">`  Bad: `<main className="p-12">`
- **S3** Width by purpose: forms `max-w-2xl`, details `max-w-4xl`, lists `max-w-6xl`.
  Good: `<form className="max-w-2xl">`  Bad: `<form className="w-full">`
- **S4** Everything works at 320 px without sideways scrolling. Tables scroll inside their own box or become cards.
  Good: `<div className="overflow-x-auto"><Table /></div>`  Bad: `<div className="min-w-[900px]">`

## Shape and depth

- **P1** (checked) Controls `rounded-lg`, cards and dialogs `rounded-xl`, a panel that holds cards `rounded-2xl`, `rounded-full` only for tags and avatars. An inner corner is never rounder than the outer one: something 8 px inside a card takes the next step down.
  Good: `rounded-lg`  Bad: `rounded-[7px]`
- **P2** Depth has three steps, and the theme sets them. Flat areas have no shadow. Cards have a hairline and a faint one. Only things that float (menus, dialogs, toasts) have a deep one.
  Good: `<Card>`  Bad: `<Card className="shadow-lg">`
- **P3** Control heights: `h-7` compact, `h-8` normal, `h-9` large. On touch screens 44 px, which `holdfast-touch.css` takes care of.
  Good: `<Button size="sm">, <Button>, <Button size="lg">`  Bad: `<Button className="h-14">`
- **P4** Icons from lucide, 16 px inside controls, 20 px alone.
  Good: `<Button><PlusIcon aria-hidden /> Add</Button>`  Bad: `<Button>➕ Add</Button>`
- **P5** A table sits in a box of its own: `overflow-hidden rounded-xl border bg-card`, without padding around it.
  Good: `<div className="overflow-hidden rounded-xl border bg-card"><Table /></div>`  Bad: `<Card className="p-6"><Table /></Card>`

## Controls and access

- **A1** (checked) Use the parts. No hand-made `<button>`, `<input>`, `<select>` or `<textarea>` in pages.
  Good: `<Button>Save</Button>`  Bad: `<button className="rounded bg-blue-600">Save</button>`
- **A2** (checked) Never build an overlay. Dialog, sheet, popover, menu and `adaptive-dialog` handle focus and Escape.
  Good: `<AdaptiveDialog>`  Bad: `<div className="fixed inset-0">`
- **A3** (checked) No `window.confirm`, `alert` or `prompt`. Use `confirm`, a toast, or a dialog.
  Good: `await confirm({ … })`  Bad: `window.confirm("Sure?")`
- **A4** (checked) Anything that can be clicked is a button or a link, and has a name. Icon buttons need `aria-label`.
  Good: `<Button size="icon" aria-label="Edit">`  Bad: `<div onClick={edit}>`
- **A5** (checked) Keep the focus ring. If you remove the outline, add a `focus-visible` style.
  Good: `outline-none focus-visible:ring-3`  Bad: `outline-none`
- **A6** The whole task can be done with the keyboard, and focus never falls back to the top of the page.
  Good: `returnFocus={addButton}`  Bad: `onDelete={() => remove(row)}, and the focused row is gone`

## States

- **X1** Everything that loads has four faces: loading, empty, failed with a retry, and ready. Use `data-view`.
  Good: `<DataView {...members}>{(list) => <Rows list={list} />}</DataView>`  Bad: `if (loading) return <Spinner />`
- **X2** No placeholder in the first 400 ms. After 3 seconds, say what is being waited for.
  Good: Nothing for 400 ms, then a skeleton, then “Still loading the orders…”  Bad: A spinner that flashes for 80 ms
- **X3** Refreshing keeps the old data on screen. A failed refresh adds a note, it does not clear the page.
  Good: The list stays, with a note above it: “Couldn’t refresh. Try again”  Bad: The list disappears and an error takes its place
- **X4** A button that starts work shows working, done and failed itself, and cannot run twice. Use `async-button`.
  Good: `<AsyncButton action={save}>Save</AsyncButton>`  Bad: `<Button onClick={save}>Save</Button>`
- **X5** Before something is lost for good, ask, and list what will be lost. Use `confirm`.
  Good: `await confirm({ title: "Delete Atlas?", consequences: ["12 files"] })`  Bad: `onClick={() => api.deleteProject(id)}`
- **X6** After an action that worked, say so once, where it happened or in a toast. Never both.
  Good: The button turns into “Saved”  Bad: The button says “Saved”, and a toast says it again

## Motion

- **M1** (checked) Press 100–160 ms, menus 150–250 ms, dialogs 200–500 ms. Nothing longer. Leaving is faster than arriving.
  Good: `duration-150`  Bad: `duration-1000`
- **M2** (checked) Name what changes. No `transition-all`.
  Good: `transition-colors`  Bad: `transition-all`
- **M3** Movement stops when the system asks for reduced motion. Add `motion-reduce:` to anything that moves.
  Good: `animate-spin motion-reduce:animate-none`  Bad: `animate-bounce`

## Words

- **W1** A button says what it does: “Delete project”, not “OK”.
  Good: `Delete project`  Bad: `OK`
- **W2** An error says what happened and what to do now, in the reader’s words.
  Good: `The list did not load. Try again.`  Bad: `Error 500`
- **W3** An empty page says what will appear here and offers the first step.
  Good: “No projects yet. Create the first one.” with a button  Bad: “No data”
- **W4** No exclamation marks, no “please”, no “successfully”.
  Good: “Invitation sent”  Bad: “Your invitation was successfully sent!”

## What to use for what

| You need | Use | Note | Install |
|---|---|---|---|
| Click and wait for a result | **async-button** (holdfast-ui) | Save, send, export, retry. | `npx --no-install holdfast-ui add @holdfast-ui/async-button` |
| Any other button | button (shadcn/ui) | `default` once per screen, then `outline`, `ghost`. | `npx --no-install holdfast-ui add button` |
| Ask before deleting, paying, or anything that cannot be undone | **confirm** (holdfast-ui) | List what will be lost in `consequences`. | `npx --no-install holdfast-ui add @holdfast-ui/confirm` |
| Load something: a list, a page, a card | **data-view** (holdfast-ui) | Loading, empty, no match, failed, refreshing. | `npx --no-install holdfast-ui add @holdfast-ui/data-view` |
| Search and filter a list | **filter-bar** (holdfast-ui) | Becomes one button with a draft on phones. | `npx --no-install holdfast-ui add @holdfast-ui/filter-bar` |
| Page through a list, or load more | **pager** (holdfast-ui) | Page numbers when the total is known, load more otherwise. | `npx --no-install holdfast-ui add @holdfast-ui/pager` |
| A field in a form | **form-row** (holdfast-ui) | Around Input, Textarea, Select, Checkbox or `search-select`. | `npx --no-install holdfast-ui add @holdfast-ui/form-row` |
| Pick one from a long or remote list | **search-select** (holdfast-ui) | Under about seven options, use `select`. | `npx --no-install holdfast-ui add @holdfast-ui/search-select` |
| Edit something without leaving the page | **adaptive-dialog** (holdfast-ui) | `center` for a short task, `side` for a longer form next to its list. More than about eight fields: a page of its own. | `npx --no-install holdfast-ui add @holdfast-ui/adaptive-dialog` |
| Show a state: paid, failed, running | **status-tag** (holdfast-ui) | For a plain label such as a category, use `badge`. | `npx --no-install holdfast-ui add @holdfast-ui/status-tag` |
| An agent asks for permission | **approval-card** (holdfast-ui) | Stays in the page, never a popup. | `npx --no-install holdfast-ui add @holdfast-ui/approval-card` |
| Follow a long run step by step | **run-timeline** (holdfast-ui) | Pause and resume included. | `npx --no-install holdfast-ui add @holdfast-ui/run-timeline` |
| Review a plan before it runs | **plan-review** (holdfast-ui) | Approve or skip each step. | `npx --no-install holdfast-ui add @holdfast-ui/plan-review` |
| Page frame and navigation | sidebar (shadcn/ui) | `page-shell` puts it together. One frame for the whole site. | `npx --no-install holdfast-ui add sidebar` |
| Where am I | breadcrumb (shadcn/ui) | From the second level down. | `npx --no-install holdfast-ui add breadcrumb` |
| Tabs inside a page | tabs (shadcn/ui) | For views of the same thing. Two to five. | `npx --no-install holdfast-ui add tabs` |
| Rows and columns | table (shadcn/ui) | Numbers right-aligned. On phones, show cards instead, or let the table scroll inside its box. | `npx --no-install holdfast-ui add table` |
| Say that it worked | toast (shadcn/ui) | Only when the place where it happened is gone. Otherwise `async-button` already says it. | `npx --no-install holdfast-ui add toast` |
| A menu of actions | dropdown-menu (shadcn/ui) | Dangerous ones last, with `confirm`. | `npx --no-install holdfast-ui add dropdown-menu` |
| A short explanation on hover | tooltip (shadcn/ui) | Never the only place where something important is said. | `npx --no-install holdfast-ui add tooltip` |
| On or off, takes effect at once | switch (shadcn/ui) | If it only counts after saving, use `checkbox`. | `npx --no-install holdfast-ui add switch` |
| Pick a date | calendar (shadcn/ui) | In a `popover`, inside a `form-row`. For a known date such as a birthday, an `Input type="date"`. | `npx --no-install holdfast-ui add calendar` |
| Upload a file | your own, by the rules | A `Button` that opens a hidden file input, inside a `form-row`. List each file with its size, its progress and a remove button. Say the limits before, not after. |  |
| A chart | chart (shadcn/ui) | Colours from `chart-1` to `chart-5`. Give the main number as text as well. | `npx --no-install holdfast-ui add chart` |
| Long text with formatting | your own, by the rules | Body `text-base`, at most 72 characters wide, headings from the scale. Code in `font-mono` on `bg-muted`. |  |
| A person | avatar (shadcn/ui) | Always with the name next to it, and initials when there is no picture. | `npx --no-install holdfast-ui add avatar` |
| Sign in | your own, by the rules | One centred card, `max-w-sm`: `form-row` twice, one `async-button`. Errors above the button, never as a popup. |  |
| Nothing here fits | your own, by the rules | Build it from the closest shadcn/ui part, with variables and sizes from the scale only, and leave a comment at the top: `not covered by the standard`. |  |
