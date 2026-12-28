# The components

Version 0.3.0. Find the one you need here, then read its own file before using it: it has an example and every prop. Do not guess a prop. Import from `@/components/holdfast-ui/<name>`.

- [action-bar](components/action-bar.md): A row of buttons for what is open. When room runs out, the words go first, then the buttons slide one by one into a menu, and come back out when there is room again. The main button always stays.
- [activity-grid](components/activity-grid.md): A year in small squares, one per day, in five shades. The day under the mouse gets up and says what it is; two clicks or one drag choose a stretch and add it up.
- [adaptive-dialog](components/adaptive-dialog.md): One dialog that sits in the middle or at the side of a wide screen and docks to the bottom of a narrow one. Resizing keeps what you typed, and the footer stays above the phone keyboard.
- [answer-stream](components/answer-stream.md): Shows a text that is still being written. It arrives in gusts and is read out of a small reserve, so it flows evenly; half-written Markdown never shows, and numbers in the text open their source.
- [approval-card](components/approval-card.md): A card for an agent that stops to ask: the exact command, the reason and the risks, then approve once, always allow a stated scope, or deny with a reason. A stray press does not approve anything.
- [async-button](components/async-button.md): A button that runs your async work and tells the whole story itself: working, done, or failed with a retry. It never changes width, and a double click runs it once.
- [avatar-stack](components/avatar-stack.md): Overlapping faces. The one you point at is lifted, its neighbours make way in a wave, and one name tag glides along. The gaps between them are cut out, so they fit any background.
- [change-log](components/change-log.md): Who changed what, and what can be taken back. Point at Undo and the changes that would go with it are struck through first, the ones that cannot go back say why.
- [code-block](components/code-block.md): Code with a copy button and marked lines, and a terminal that follows the output, then folds the middle of a long run and marks the error lines.
- [code-input](components/code-input.md): A code of 4 to 8 characters. When the last one is in, the cells gather into one strip while it is checked. Right, and the strip turns green; wrong, and they spring apart, empty, ready for the next try.
- [color-picker](components/color-picker.md): Pick a colour with a drop that holds it. While you drag, the picker says whether white or black text reads better on it, with the contrast ratio.
- [command-menu](components/command-menu.md): Press ⌘K, type a few letters, press Enter. The list closes in on what matches, commands can open a page of their own, and one that takes a moment shows its work in its row.
- [compare-slider](components/compare-slider.md): Two pictures on top of each other, and a seam to drag between them. The seam bends like a string when you pull it fast, and swings straight when you let go.
- [confirm](components/confirm.md): `await confirm()` asks before something irreversible, runs the work inside the dialog, and if it fails stays open with the reason and a retry.
- [context-meter](components/context-meter.md): How much room a conversation has left, as a small tank beside the input. Open it for the parts. Point at Remove and the water shows where it would fall to before anything is gone.
- [data-grid](components/data-grid.md): A table for work: give it columns and rows. Pull a column and a line follows your hand through every row; drag its heading and the whole column lifts off.
- [data-view](components/data-view.md): A region that shows fetched data through loading, refreshing, failing and being empty, and never clears what you were reading because a later request failed.
- [date-range](components/date-range.md): A calendar in which the range is one ribbon running through the weeks. Click twice, drag across the days, take hold of an end, pick a common range, or type the dates.
- [diff-review](components/diff-review.md): Shows what changed between two texts and lets a person accept or reject it change by change. The bar beside a change becomes a tick or a cross, and the next one slides into view.
- [file-drop](components/file-drop.md): Drop files, paste them or choose them. The pile of paper opens for what is coming, each file becomes a row whose ground fills up as it is sent, and what is turned away says why.
- [filter-bar](components/filter-bar.md): Search and filters above a list. On wide screens each condition is a dropdown that applies at once; on phones they fold into one button and apply when you say so.
- [fine-slider](components/fine-slider.md): A slider with its name and value inside the bar. The ruler rises around your hand, it gives a little at the ends, and the number can be typed.
- [form-row](components/form-row.md): A label, a hint, a control and its error, wired together for screen readers. The line for the error is reserved, so the page does not jump when one appears.
- [ghost-text](components/ghost-text.md): A text field that offers the rest of the sentence in grey when the hand rests. Tab takes it, and the grey turns solid from left to right.
- [hold-button](components/hold-button.md): A button for what cannot be undone. It fills like a glass while you hold it, runs when it is full, and empties again if you let go too early.
- [image-viewer](components/image-viewer.md): A picture grows out of its thumbnail and flies back into it. Swipe to the next one, zoom with the wheel, two fingers or a double press, and pull it down to put it away.
- [main-action](components/main-action.md): The one button that makes something new. On a wide screen it stands in the title row, on a phone it floats at the thumb and folds to its icon while the page scrolls. A press, and the button itself grows into the form.
- [message-actions](components/message-actions.md): The row under an answer: copy, write again, rate with a reason, and switch between versions. Point at a version arrow and the words that differ are tinted; switch, and the tint on the new words drains away from left to right.
- [number-scrub](components/number-scrub.md): A number field you change by dragging its name sideways. The digits turn like an odometer, a tape below shows how far you have gone, and it works out sums such as 12*3 or +10%.
- [page-console](components/page-console.md): A workbench for work that is running: the tasks on the left with those waiting for you first, what is being done in the middle with a box to write into, and what needs your answer on the right. Two columns and one on smaller screens.
- [page-dashboard](components/page-dashboard.md): How is it going, and what needs me: a row of numbers read together, one large chart to mark a stretch in, a short list of what cannot wait, and the rows behind it all. One date range moves everything.
- [page-form](components/page-form.md): A page for creating or editing one thing: a longer form has its parts listed on the left and a preview on the right that follows what is typed, with a list of what to fix, a Save button that stays in sight, and a question before unsaved changes are lost.
- [page-list](components/page-list.md): A page of many things: ready views, search and filters, a table that becomes cards on phones, boxes to do something with several at once, and a row that opens beside the list instead of on a page of its own.
- [page-settings](components/page-settings.md): Settings in groups, listed on the left while the page scrolls. Each group shows its Save button once something in it was changed; the danger zone asks first, and so does leaving with something unsaved.
- [page-shell](components/page-shell.md): The one frame around every page: a sidebar with workspaces, search, pinned things and usage that folds up to icons and becomes a drawer on phones, a top bar with the way up, and a width for every kind of page.
- [pager](components/pager.md): Page numbers or “load more”, with busy, failure and retry built in, and keyboard focus that stays put after the page turns.
- [plan-review](components/plan-review.md): A plan you approve or skip step by step before it runs. The run button says why it is unavailable, and while it runs the total stays at the number you approved.
- [pour-menu](components/pour-menu.md): A menu and a select in one. Opened with a mouse or a finger, the sheet pours out of the button on a neck of water that thins and breaks; opened with a key, it is simply there.
- [prompt-box](components/prompt-box.md): A message box for AI products. What you wrote leaves upwards, the arrow turns into a stop button, and a message that fails comes back exactly as it was.
- [question-card](components/question-card.md): A card for an agent that stops to let you choose. Number keys answer, each answered question slides up into a one-line record that can be reopened, and there is room for an answer of your own.
- [range-histogram](components/range-histogram.md): A filter for a price or a length that shows what is there. Pull an end and the bars get up or lie down one by one, while the range and the number of items are written above. Both ends can also be typed.
- [run-timeline](components/run-timeline.md): The steps of a long run in a box of fixed height that follows the current one, and stops following as soon as you scroll back.
- [search-field](components/search-field.md): One search field that says what it can find. Where there is no room it is an icon, and opens from there over what stands beside it. Results while typing, conditions as blocks, parts to search in, and what was searched for lately.
- [search-select](components/search-select.md): Pick one item by typing, from a list you pass or from your server. Searching, nothing found and failed each get their own row, and the chosen name stays put while results change.
- [segmented](components/segmented.md): One of a few options, on a sheet you can take hold of. It flattens a little under the hand, darkens the words it passes, and springs into the nearest place when you let go.
- [selection-bar](components/selection-bar.md): Comes up when something in a list is selected, with the count and what can be done. Delete asks, works and reports in the same bar, which grows and shrinks with what it says.
- [session-tide](components/session-tide.md): A card that comes up shortly before something runs out. Water rises over the time left, and goes out again when it is renewed.
- [slide-confirm](components/slide-confirm.md): Push the knob to the end to pay or publish. It gets lighter on the way, the end pulls it in, and what happens next comes to light behind it. Let go earlier and it runs back.
- [sortable-list](components/sortable-list.md): Take a row by its grip and it lifts off the list. The others make room, and it lands flat where you let go. Or press the grip once, and buttons at the end of the row move it. Rows can also move between two lists.
- [stat-tile](components/stat-tile.md): One number, what it is compared with, and the days behind it. Slide along the line and the number, the date and the comparison turn to that day; in a row, every tile goes there together.
- [status-tag](components/status-tag.md): A small tag that says how something is going with a colour and a shape together, and keeps “went up or down” apart from “good or bad”.
- [step-track](components/step-track.md): Shows where somebody is in a form of several steps. Going on, the colour runs along the line and opens the next dot. Without room for a row it becomes one line that opens.
- [tag-input](components/tag-input.md): Type, press Enter, and the words set into a tag where they stand. Paste a whole list at once, change a tag in place, and see at once which ones are not right.
- [tip-group](components/tip-group.md): One tip for a row of buttons. From one button to the next it glides over, stretches to the new width, and its words change in the direction of the hand.
- [toast-stack](components/toast-stack.md): Short messages in a stack that fans out under the pointer. A toast changes in place from working to done, offers Undo on a ground that runs out with the time, and can be thrown away sideways.
- [tool-call](components/tool-call.md): The tools an agent has used, one row each, with their durations drawn on one shared time scale. Failures open with a retry; a finished run folds into one line.
- [tree-view](components/tree-view.md): Folders in folders. Children slide out from under their folder while the guide line is drawn, and a file held over a closed folder opens it.
- [trend-chart](components/trend-chart.md): One to three lines over time, and the same days one period earlier. The crosshair holds on to the nearest point, a drag marks a stretch and says how much it changed, and another range is a zoom, not a new picture.
- [usage-meter](components/usage-meter.md): How much of a limit is used, and by what. Point at a part and it lifts out of the bar while the number turns to its own. Past the limit, the bar comes out of its frame and says by how much.
- [wave-player](components/wave-player.md): Plays a voice message along its own waveform. The bars rise towards the pointer and show the time there; press and drag to find the place.
- [wheel-picker](components/wheel-picker.md): Turning wheels to pick from, side by side. Throw one and it coasts, slows down and drops into a row. For the time there is a ready-made one.

The built-in texts ("Loading…", "Try again", "Required") are in English and Chinese. They follow the page once the app is wrapped:

```tsx
import { HoldfastLocale } from "@/lib/holdfast-ui/labels"

<HoldfastLocale locale="zh"><App /></HoldfastLocale>
```

For any other language, or to change one text, pass `labels` to the component.
