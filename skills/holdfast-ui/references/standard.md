# The standard

Version 0.3.1. Rules marked "checked" are counted by `audit`. The others need eyes.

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

- **T1** (checked) Six sizes: `text-xs` 12, `text-sm` 14, `text-base` 16, `text-xl` 20, `text-2xl` 24, `text-3xl` 30. The one headline of a landing page may go up to `text-7xl`, that of a page of a website up to `text-5xl`. A signature, or the one loud number of a page, may be larger still: once, with `holdfast-ui-ignore H6` and the reason.
  Good: `text-sm`  Bad: `text-[13px]`
- **T2** In an application: page title `text-2xl font-semibold`. Section title `text-base font-semibold`. Card title `text-sm font-medium`. Body and controls `text-sm`. Notes `text-xs text-muted-foreground`.
  Good: `<h1 className="text-2xl font-semibold">`  Bad: `<h1 className="text-lg font-bold">`
- **T3** Numbers that line up or change use `tabular-nums`, and are right-aligned in tables. Dates and amounts go through the project’s one formatter.
  Good: `<TableCell className="text-right tabular-nums">1,284</TableCell>`  Bad: `<TableCell>1,284</TableCell>`
- **T4** Links in an interface are not underlined. One that stands by itself is a quiet button on a soft ground; inside running text a link lies on the same soft ground, so it is found without colour. Nothing hangs behind the words.
  Good: `<a className="rounded-lg bg-foreground/6 px-3">All members</a>`  Bad: `<a className="underline">All members →</a>`
- **T5** Words that matter are never cut to “…”. Shorten them, or let them take a second line. In a table with rows of one line a long value may be cut, as long as opening the row, or its tip, shows all of it. A last line with a single word on it is pulled up with `text-pretty`.
  Good: `<p className="text-pretty">`  Bad: `<p className="truncate">`

## Space and layout

- **S1** (checked) Spacing comes from one row of numbers, in steps of 4 px, and has three ranges: 2–8 px inside a part, 12–24 px between parts, 32–96 px between areas of a page. No `p-[13px]`.
  Good: `gap-4 p-6`  Bad: `gap-[15px] p-[22px]`
- **S2** Page padding `p-4` on phones, `sm:p-6` from there, `lg:p-8` on wide screens. Sections `gap-6`, items inside a section `gap-2` or `gap-3`. Rows of a form `gap-1`, because `form-row` already keeps a line free for its message.
  Good: `<main className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">`  Bad: `<main className="p-12">`
- **S3** Width by purpose: forms `max-w-2xl`, details `max-w-4xl`, lists `max-w-6xl`.
  Good: `<form className="max-w-2xl">`  Bad: `<form className="w-full">`
- **S4** Everything works at 320 px without sideways scrolling. Tables scroll inside their own box or become cards.
  Good: `<div className="overflow-x-auto"><Table /></div>`  Bad: `<div className="min-w-[900px]">`
- **S5** Near means together. The gap inside a group is at most half the gap to the next group, so groups need no lines.
  Good: `<div className="flex flex-col gap-6"><div className="flex flex-col gap-2">`  Bad: The same gap everywhere
- **S6** Twelve columns with 24 px between them. Everything starts on a column and ends on a column. Title, text and table begin on the same line.
  Good: `<div className="grid grid-cols-12 gap-6">`  Bad: `<div className="ml-7 w-[43%]">`
- **S7** Pick the layout by the job: `page-dashboard`, `page-list`, `page-form`, `page-settings` or `page-console`. Build one of your own only when none fits, on one of three skeletons: a list, a list with its detail beside it, or a main area with a side area (2 : 1).
  Good: `<PageConsole />`  Bad: A dashboard of boxes in every size
- **S8** What belongs together touches. Cells of one group share a hairline instead of floating as separate cards. Only what could be picked up on its own is a card.
  Good: `<div className="grid gap-px overflow-hidden rounded-2xl border bg-border">`  Bad: `<div className="grid gap-6"><Card /><Card /><Card /></div>`
- **S9** The first screen of a page that should convince somebody shows one object, large, that can be named with one noun. Its headline is at least three times the body text, about three quarters of it is calm ground, and it has one accent colour.
  Good: One thing next to the headline, cut off by the edge  Bad: Seven cards, each with something else to say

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
- **P6** Something with a question or a task in it is a tray with a raised sheet on it: what is read lies on the sheet, what is pressed stays on the tray below. Use `surface` from `lib/holdfast-ui/surface`. Plain content stays a plain card.
  Good: `<Card className={surface.tray}><div className={surface.sheet}>…</div>`  Bad: `<Card><Card>…</Card></Card>`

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
- **A7** A file is not a line of text. Offer what people do with it: look at it, copy it, hand it to their AI. Saving it comes last.
  Good: “Copy for my AI”, “Read it here”  Bad: `<a href="/DESIGN.md">DESIGN.md</a>`

## Where things go

- **L1** A search field stands next to what it searches. The whole product: the top bar, or ⌘K. One table: at its top left, and it stays there while the table scrolls. The menu: at the top of the sidebar. On a phone it goes to the bottom, where the thumb is (`search-field` with `dock="bottom"`), unless something there matters more. The search inside `filter-bar` stays with its filters; do not add a second one.
  Good: Above the orders, left: search orders  Bad: One search box in the top bar that only filters this table
  After: [Apple HIG, Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields)
- **L2** The field says what it can find. Results come while typing; the clear button comes with the first letter, and Escape clears too. It starts with everything and lets people narrow it down. A dozen things that fit on one screen need no search.
  Good: Order number, customer or city  Bad: Search…
  After: [Carbon, Search](https://carbondesignsystem.com/building-blocks/core/components/search/guidelines)
- **L3** One button on a screen makes something new. On a wide screen it stands at the end of the title row. On a phone it floats at the bottom end, shrinks to its icon while the page scrolls down, and never covers the last row. When nothing can be made here, it is not there; it does not stand there greyed out. Nothing that deletes or archives ever floats. Use `main-action`.
  Good: New order, floating at the thumb  Bad: Two floating buttons, one of them a bin
  After: [Material 3, Floating action button](https://m3.material.io/components/floating-action-button/guidelines)
- **L4** A toolbar has at most three groups, the most used first, with room or a hairline between them. What can lose work stands in a group of its own. It never breaks into a second line: what does not fit goes into “More”, from the end, with its icon and its words. The main button is at the end and always in sight. Use `action-bar`.
  Good: Upload, New folder | Share | Delete, More  Bad: Fourteen buttons on two lines
  After: [Fluent 2, Toolbar](https://fluent2.microsoft.design/components/web/react/core/toolbar/usage)
- **L5** Once rows are ticked, the actions are about those rows: how many, what can be done, how to get out. The actions of single rows step back meanwhile. The box in the heading has three states. When there is more than this page, ask: “All 1,284, or the 50 on this page?” Use `data-grid` with `bulkActions`.
  Good: 12 selected: Export, Mark as paid, Cancel  Bad: Opening twelve rows one after the other
  After: [Carbon, Data table](https://carbondesignsystem.com/building-blocks/core/components/data-table/guidelines)
- **L6** One or two actions for a row stand in the row as icon buttons. Three or more go into one “⋯”. With a mouse they come when the pointer is on the row or the focus is in it; on a touch screen they are always there, and two may share a “⋯” as well. Never a “⋯” with one thing in it. Use `rowActions`.
  Good: Two icons at the end of the row  Bad: “⋯” with one thing in it
  After: [Carbon, Data table](https://carbondesignsystem.com/building-blocks/core/components/data-table/guidelines)
- **L7** A column heading is one or two words. The sort arrow shows on the column that is sorted and on the one under the pointer, nowhere else. Heading, rows, toolbar and pager have one height step.
  Good: Amount ↓  Bad: An arrow on every heading
  After: [Carbon, Data table](https://carbondesignsystem.com/building-blocks/core/components/data-table/guidelines)

## States

- **X1** Everything that loads has four faces: loading, empty, failed with a retry, and ready. Use `data-view`.
  Good: `<DataView {...members}>{(list) => <Rows list={list} />}</DataView>`  Bad: `if (loading) return <Spinner />`
- **X2** No placeholder in the first 400 ms. After 3 seconds, say what is being waited for.
  Good: Nothing for 400 ms, then a skeleton, then “Still loading the orders…”  Bad: A spinner that flashes for 80 ms
- **X3** Refreshing keeps the old data on screen. A failed refresh adds a note, it does not clear the page.
  Good: The list stays, with a note above it: “Couldn’t refresh. Try again”  Bad: The list disappears and an error takes its place
- **X4** A button that starts work shows working, done and failed itself, and cannot run twice. Use `async-button`.
  Good: `<AsyncButton action={save}>Save</AsyncButton>`  Bad: `<Button onClick={save}>Save</Button>`
- **X5** Before something is lost for good, ask, and list what will be lost. Use `confirm`. Two exceptions: `hold-button` for a small loss that happens often, and `slide-confirm` for the one last step of a page that loses nothing (pay, publish, send).
  Good: `await confirm({ title: "Delete Atlas?", consequences: ["12 files"] })`  Bad: `onClick={() => api.deleteProject(id)}`
- **X6** After an action that worked, say so once, where it happened or in a toast. Never both.
  Good: The button turns into “Saved”  Bad: The button says “Saved”, and a toast says it again

## Motion

- **M1** (checked) Press 100–160 ms, menus 150–250 ms, dialogs and changes in place 200–500 ms. Nothing longer, except what turns while work is going on. Leaving is faster than arriving. What arrives lands like a spring: `ease-hf-spring`, or `ease-hf-glide` where it must not go past its end.
  Good: `duration-150`  Bad: `duration-1000`
- **M2** (checked) Name what changes. No `transition-all`.
  Good: `transition-colors`  Bad: `transition-all`
- **M3** Movement stops when the system asks for reduced motion. Add `motion-reduce:` to anything that moves.
  Good: `animate-spin motion-reduce:animate-none`  Bad: `animate-bounce`
- **M4** Movement explains a change, so nothing performs on arrival. What was there grows, folds up or slides into what comes next, and its neighbours close the gap. One thing leads at a time. Use `Glide`, `Roll`, `Tick` and `useFlow` from `lib/holdfast-ui/animate`.
  Good: `<Glide to="[aria-current=page]" />`  Bad: `<Card className="animate-bounce">`
- **M5** How often decides whether it moves. What the keyboard starts, and what is done a hundred times a day, is there at once, or fades in under 100 ms. Movement is for what happens now and then.
  Good: Arrow keys move the highlight at once; a pointer lets it glide  Bad: The command menu takes 320 ms to open, every time

## Words

- **W1** A button says what it does: “Delete project”, not “OK”.
  Good: `Delete project`  Bad: `OK`
- **W2** An error says what happened and what to do now, in the reader’s words.
  Good: `The list did not load. Try again.`  Bad: `Error 500`
- **W3** An empty page says what will appear here and offers the first step.
  Good: “No projects yet. Create the first one.” with a button  Bad: “No data”
- **W4** No exclamation marks, no “please”, no “successfully”.
  Good: “Invitation sent”  Bad: “Your invitation was successfully sent!”
- **W5** One thing keeps one name, from the button to the message afterwards. Two facts may share a line; from the third on they get a line or a column each, not a chain of dots.
  Good: “Publish”, then “Published”  Bad: Draft · 3 min ago · 12 files · Ada · v2

## Habits that give it away

- **D1** (checked) No arrow behind the words of a link or a button. If it does not say where it goes, the words are wrong, not the arrow missing. Say it: “All invoices”.
  Good: `<Button>All invoices</Button>`  Bad: `<Button>Learn more <ArrowRight /></Button>`
- **D2** (checked) No little label above a heading: no pill with news or a version, no spaced-out capitals. If it matters it goes into the sentence below. If it does not, it goes.
  Good: `<h1>…</h1><p>…, new in 0.3</p>`  Bad: `<Badge>New in 0.3</Badge><h1>…</h1>`
- **D3** (checked) No gradient in letters and no coloured glow around things. Size, weight and room make something important.
  Good: `text-3xl font-semibold`  Bad: `bg-clip-text text-transparent`
- **D4** (checked) Nothing gets up when the pointer comes by. A card that jumps moves its neighbours and says nothing. Change its ground or its line instead.
  Good: `hover:bg-muted`  Bad: `hover:-translate-y-1`
- **D5** No row of cards with an icon, a title and one line each. A grid is for equals that have something real in every cell. One example that works says more than three claims.
  Good: One table, with your columns, that can be sorted  Bad: Fast · Flexible · Secure, with an icon each
- **D6** A page has one to three loud moments. Name them before you begin; everything else steps back. A page for daily work may have none.
  Good: One number, 14 rem high, and quiet text around it  Bad: Every section with the same big heading and the same grid
- **D7** A number says what it is compared with. A chart stands under the question it answers. Without that, both are decoration.
  Good: 4.2%, half a point better than in November  Bad: 4.2%
- **D8** If the sentence would also fit on somebody else’s page, write it again, with the thing, the number or the deed in it.
  Good: “243 changes to shadcn/ui in half a year”  Bad: “Build better products, faster”
