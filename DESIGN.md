# Design standard

Generated from `design/`, version 0.3.1. Rules marked "checked" are counted by `holdfast-ui audit`. The others need eyes.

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

## What to use for what

| You need | Use | Note | Install |
|---|---|---|---|
| Click and wait for a result | **async-button** (holdfast-ui) | Save, send, export, retry. | `npx --no-install holdfast-ui add @holdfast-ui/async-button` |
| The one button that makes something new | **main-action** (holdfast-ui) | At the end of the title row; floats at the bottom on a phone. | `npx --no-install holdfast-ui add @holdfast-ui/main-action` |
| Any other button | button (shadcn/ui) | `default` once per screen, then `outline`, `ghost`. | `npx --no-install holdfast-ui add button` |
| Ask before deleting, or before anything else is lost for good | **confirm** (holdfast-ui) | List what will be lost in `consequences`. | `npx --no-install holdfast-ui add @holdfast-ui/confirm` |
| Something dangerous that is done often, without a dialog each time | **hold-button** (holdfast-ui) | For one thing at a time. If a lot is lost, still use `confirm`. | `npx --no-install holdfast-ui add @holdfast-ui/hold-button` |
| One final step: pay, publish, send | **slide-confirm** (holdfast-ui) | Once per page. | `npx --no-install holdfast-ui add @holdfast-ui/slide-confirm` |
| Load something: a list, a page, a card | **data-view** (holdfast-ui) | Loading, empty, no match, failed, refreshing. | `npx --no-install holdfast-ui add @holdfast-ui/data-view` |
| Search and filter a list | **filter-bar** (holdfast-ui) | Becomes one button with a draft on phones. | `npx --no-install holdfast-ui add @holdfast-ui/filter-bar` |
| One search field, for a page or the whole product | **search-field** (holdfast-ui) | Shrinks to an icon where room is short; sits at the thumb on a phone. With conditions next to it: `filter-bar`. | `npx --no-install holdfast-ui add @holdfast-ui/search-field` |
| Get anywhere by keyboard | **command-menu** (holdfast-ui) | ⌘K. Everything in it can also be reached without it. | `npx --no-install holdfast-ui add @holdfast-ui/command-menu` |
| Page through a list, or load more | **pager** (holdfast-ui) | Page numbers when the total is known, load more otherwise. | `npx --no-install holdfast-ui add @holdfast-ui/pager` |
| A field in a form | **form-row** (holdfast-ui) | Around Input, Textarea, Select, Checkbox or `search-select`. | `npx --no-install holdfast-ui add @holdfast-ui/form-row` |
| Try out a value while looking at the result | **fine-slider** (holdfast-ui) | Size, opacity, speed. Mark the recommended value with `home`. | `npx --no-install holdfast-ui add @holdfast-ui/fine-slider` |
| A number people know | **number-scrub** (holdfast-ui) | Amounts, sizes, counts. It takes sums such as `12*3`. | `npx --no-install holdfast-ui add @holdfast-ui/number-scrub` |
| A time of day | **wheel-picker** (holdfast-ui) | `TimeWheel`. Best on phones. | `npx --no-install holdfast-ui add @holdfast-ui/wheel-picker` |
| A colour | **color-picker** (holdfast-ui) | `ColorField` in a form. It says whether text on it can be read. | `npx --no-install holdfast-ui add @holdfast-ui/color-picker` |
| A code from a message | **code-input** (holdfast-ui) | It checks by itself when the last digit is in. | `npx --no-install holdfast-ui add @holdfast-ui/code-input` |
| Several short words: tags, recipients | **tag-input** (holdfast-ui) | Paste a whole list at once. | `npx --no-install holdfast-ui add @holdfast-ui/tag-input` |
| A range on a scale: price, duration | **range-histogram** (holdfast-ui) | Shows how much there is in each part before one chooses. | `npx --no-install holdfast-ui add @holdfast-ui/range-histogram` |
| Pick one from a long or remote list | **search-select** (holdfast-ui) | Under about seven options, use `select`. | `npx --no-install holdfast-ui add @holdfast-ui/search-select` |
| Edit something without leaving the page | **adaptive-dialog** (holdfast-ui) | `center` for a short task, `side` for a longer form next to its list. More than about eight fields: a page of its own. | `npx --no-install holdfast-ui add @holdfast-ui/adaptive-dialog` |
| Show a state: paid, failed, running | **status-tag** (holdfast-ui) | For a plain label such as a category, use `badge`. | `npx --no-install holdfast-ui add @holdfast-ui/status-tag` |
| An agent asks for permission | **approval-card** (holdfast-ui) | Stays in the page, never a popup. | `npx --no-install holdfast-ui add @holdfast-ui/approval-card` |
| Follow a long run step by step | **run-timeline** (holdfast-ui) | Pause and resume included. | `npx --no-install holdfast-ui add @holdfast-ui/run-timeline` |
| Review a plan before it runs | **plan-review** (holdfast-ui) | Approve or skip each step. | `npx --no-install holdfast-ui add @holdfast-ui/plan-review` |
| Put things in order by hand | **sortable-list** (holdfast-ui) | Up to about fifty. More: sort by a column. | `npx --no-install holdfast-ui add @holdfast-ui/sortable-list` |
| Folders, or anything inside something else | **tree-view** (holdfast-ui) | Four levels are easy to follow, eight are the limit. | `npx --no-install holdfast-ui add @holdfast-ui/tree-view` |
| A task in several steps | **step-track** (holdfast-ui) | Three to eight. What was entered stays when going back. | `npx --no-install holdfast-ui add @holdfast-ui/step-track` |
| Write to an AI | **prompt-box** (holdfast-ui) | The draft comes back if sending fails. | `npx --no-install holdfast-ui add @holdfast-ui/prompt-box` |
| Show an AI’s answer while it is written | **answer-stream** (holdfast-ui) | With sources, if there are any. | `npx --no-install holdfast-ui add @holdfast-ui/answer-stream` |
| Go through changes to a text or to code | **diff-review** (holdfast-ui) | Accept or reject piece by piece. | `npx --no-install holdfast-ui add @holdfast-ui/diff-review` |
| Ask somebody to choose, before an agent goes on | **question-card** (holdfast-ui) | Yes or no to one action is `approval-card`. | `npx --no-install holdfast-ui add @holdfast-ui/question-card` |
| Under an answer: copy, write again, rate, compare versions | **message-actions** (holdfast-ui) | `answer-stream` has the first three already. | `npx --no-install holdfast-ui add @holdfast-ui/message-actions` |
| Which tools an agent used, with what result | **tool-call** (holdfast-ui) | For the steps of a longer job: `run-timeline`. | `npx --no-install holdfast-ui add @holdfast-ui/tool-call` |
| Code to read, or what a command printed | **code-block** (holdfast-ui) | `Terminal` for output. For a change: `diff-review`. | `npx --no-install holdfast-ui add @holdfast-ui/code-block` |
| How much room a conversation has left | **context-meter** (holdfast-ui) | A quota that starts again: `usage-meter`. | `npx --no-install holdfast-ui add @holdfast-ui/context-meter` |
| Who changed what, and taking it back | **change-log** (holdfast-ui) | It shows what else would be undone, before it is. | `npx --no-install holdfast-ui add @holdfast-ui/change-log` |
| Something is about to run out, and one press renews it | **session-tide** (holdfast-ui) | A login, a reserved seat, an edit lock. | `npx --no-install holdfast-ui add @holdfast-ui/session-tide` |
| Guess the rest of a sentence while it is written | **ghost-text** (holdfast-ui) | For sending messages with files and commands: `prompt-box`. | `npx --no-install holdfast-ui add @holdfast-ui/ghost-text` |
| Page frame and navigation | sidebar (shadcn/ui) | `page-shell` puts it together. One frame for the whole site. | `npx --no-install holdfast-ui add sidebar` |
| Where am I | breadcrumb (shadcn/ui) | From the second level down. | `npx --no-install holdfast-ui add breadcrumb` |
| Tabs inside a page | tabs (shadcn/ui) | Parts of a page that each have a heading. The same data seen another way: `segmented`. | `npx --no-install holdfast-ui add tabs` |
| Pick one of two to five, all in sight | **segmented** (holdfast-ui) | A setting or a way of looking at something. More than about seven: `search-select`. | `npx --no-install holdfast-ui add @holdfast-ui/segmented` |
| A table to read | table (shadcn/ui) | Numbers right-aligned. On phones, show cards instead, or let the table scroll inside its box. | `npx --no-install holdfast-ui add table` |
| A table to work in: sort, select, resize, edit | **data-grid** (holdfast-ui) | With `bulkActions` it brings the bar for the ticked rows along. Do not add `selection-bar` yourself. | `npx --no-install holdfast-ui add @holdfast-ui/data-grid` |
| Do something with several selected things that are not in a `data-grid` | **selection-bar** (holdfast-ui) | It asks before deleting by itself. | `npx --no-install holdfast-ui add @holdfast-ui/selection-bar` |
| Say that it worked | **toast-stack** (holdfast-ui) | Only when the place where it happened is gone. Otherwise `async-button` already says it. | `npx --no-install holdfast-ui add @holdfast-ui/toast-stack` |
| A row of buttons for what is open or shown | **action-bar** (holdfast-ui) | Folds into “More” by itself when it gets narrow. | `npx --no-install holdfast-ui add @holdfast-ui/action-bar` |
| A menu of actions | dropdown-menu (shadcn/ui) | Dangerous ones last, with `confirm`. | `npx --no-install holdfast-ui add dropdown-menu` |
| A menu or a choice that should be noticed | **pour-menu** (holdfast-ui) | Once on a screen. Everywhere else `dropdown-menu` and `select`. | `npx --no-install holdfast-ui add @holdfast-ui/pour-menu` |
| A short explanation on hover | tooltip (shadcn/ui) | Never the only place where something important is said. | `npx --no-install holdfast-ui add tooltip` |
| Hints for a whole row of icon buttons | **tip-group** (holdfast-ui) | One hint that moves along, with the shortcut in it. | `npx --no-install holdfast-ui add @holdfast-ui/tip-group` |
| On or off, takes effect at once | switch (shadcn/ui) | If it only counts after saving, use `checkbox`. | `npx --no-install holdfast-ui add switch` |
| Pick a date, or from one day to another | **date-range** (holdfast-ui) | `mode="single"` for one day. For a known date such as a birthday, an `Input type="date"`. | `npx --no-install holdfast-ui add @holdfast-ui/date-range` |
| Upload files | **file-drop** (holdfast-ui) | Say the limits before, not after. | `npx --no-install holdfast-ui add @holdfast-ui/file-drop` |
| One important number | **stat-tile** (holdfast-ui) | Say what it is compared with. `StatRow` puts several in one block. | `npx --no-install holdfast-ui add @holdfast-ui/stat-tile` |
| A chart of something over time | **trend-chart** (holdfast-ui) | Up to three lines. Give the main number as text as well. Bars, pies and the rest: `chart` from shadcn/ui, colours from `chart-1` to `chart-5`. | `npx --no-install holdfast-ui add @holdfast-ui/trend-chart` |
| How much of a limit is used | **usage-meter** (holdfast-ui) | Name the kinds, and say when it starts again. | `npx --no-install holdfast-ui add @holdfast-ui/usage-meter` |
| What happened on which day of the year | **activity-grid** (holdfast-ui) | For a pattern, not for exact numbers. | `npx --no-install holdfast-ui add @holdfast-ui/activity-grid` |
| Pictures, to look at closely | **image-viewer** (holdfast-ui) | Every picture has an `alt`. | `npx --no-install holdfast-ui add @holdfast-ui/image-viewer` |
| Before and after | **compare-slider** (holdfast-ui) | Both at the same size and from the same place. | `npx --no-install holdfast-ui add @holdfast-ui/compare-slider` |
| A voice message or a recording | **wave-player** (holdfast-ui) | Offer the words as text next to it. | `npx --no-install holdfast-ui add @holdfast-ui/wave-player` |
| Long text with formatting | your own, by the rules | Body `text-base`, at most 72 characters wide, headings from the scale. Code in `font-mono` on `bg-muted`. |  |
| A person | avatar (shadcn/ui) | Always with the name next to it, and initials when there is no picture. | `npx --no-install holdfast-ui add avatar` |
| Several people | **avatar-stack** (holdfast-ui) | The rest behind “+5”, with their names. | `npx --no-install holdfast-ui add @holdfast-ui/avatar-stack` |
| Sign in | your own, by the rules | One centred card, `max-w-sm`: `form-row` twice, one `async-button`. Errors above the button, never as a popup. |  |
| Nothing here fits | your own, by the rules | Build it from the closest shadcn/ui part, with variables and sizes from the scale only, and leave a comment at the top: `not covered by the standard`. |  |
