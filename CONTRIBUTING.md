# Writing a component

`registry/async-button` is the pattern for something that finishes a task, `registry/fine-slider` for something that is moved by hand. Copy their shape, not just their style.

```
registry/<name>/component.tsx   what users install, one file
registry/<name>/demo.tsx        Playground (knobs arrive as props) and fixed scenes in `demos`
registry/<name>/meta.ts         the page, the .md, llms.txt and the Skill are generated from this
registry/<name>/e2e.ts          the behaviour this component promises
registry/lib/*                  shared pieces: dragging, springs, rolling numbers, the tray and the sheet
site/src/home/scenes/<name>.tsx the little film in the gallery, and its one line of text
```

**Imports.** Users' projects get these paths rewritten, so use exactly these forms:
`@/registry/base-nova/ui/<shadcn part>`, `@/registry/base-nova/components/holdfast-ui/<our component>`, `@/registry/base-nova/lib/holdfast-ui/<shared piece>`, `cn` from `"cn"`, icons from `lucide-react`.

**Rules**

- Popups are always shadcn/ui parts (Base UI underneath). Never write your own overlay, focus trap or Escape handling.
- Colours only through variables: `bg-card`, `text-muted-foreground`, `text-destructive`, `text-success`, `text-warning`, `text-info`, `border`. No hex, no `gray-500`.
- Sizes from the scale: text `xs sm base xl 2xl 3xl`; controls `rounded-lg`, cards and dialogs `rounded-xl`. No `text-[13px]`, no `transition-all`.
- Timing from `lib/motion`. Movement stops when the system asks for reduced motion.
- `touch` from `lib/motion` on anything that can be pressed.
- Status is never colour alone: add an icon or a word.
- A control that is busy uses `aria-disabled` and ignores the press in its handler. `disabled` drops the keyboard focus.
- After something closes or disappears, focus goes somewhere useful, never to `body`.
- Built-in texts live in one exported `<name>Labels` with `en` and `zh`, read through `useLabels`, and every one can be replaced with `labels`.
- Export the props type as `<Component>Props`. Every prop of it is in `meta.ts`.
- Comments say why, not what.

**Scenes.** `normal` and `worst` are required, `empty` where it means something. `worst` holds the longest unbroken word, the longest sentence, and as many items as can really happen (1000 for lists). The shared checks in `tests/e2e/common.spec.ts` run over every scene: 320 px, 200% zoom, axe in light and dark, 44 px targets. Four difficult accents and reduced motion are tried on the normal one.

**What makes it fine.** One moment worth remembering, and that moment explains something. Everything else is quiet. It also looks good when nothing moves. It follows the hand without delay, gives a little at its ends, and survives Escape, a lost pointer and a second press. Nothing performs on arrival. Every state has been drawn: resting, hovered, pressed, focused by keyboard, dragged, working, done, failed, disabled, empty, full.

**Look closely.** `node tests/shoot.mjs my-shots.mjs` takes pictures of a scene at twice the size, light next to dark, and films a change frame by frame at a tenth of its speed (`HF_PORT` is the port of the test bench). Look at the pictures before saying it is done.

**Before handing in**

```
npm run typecheck
npm run lint
node cli/index.mjs audit          # has to stay at 0
HF_PORT=<yours> HF_ONLY=<name> npx playwright test registry/<name> tests/e2e/common.spec.ts
```

# Working on the command

`cli/` is plain JavaScript that runs without a build. `cli/merge.mjs` decides what an update does to somebody's file, so a change there needs a test in `tests/unit/merge.test.mjs`, and these three have to stay good:

```
npm run test:unit
node tests/replay/run.mjs            # a year of real shadcn/ui updates; "lost" must be empty
node tests/flow/run.mjs              # the whole way through three real projects
```

When in doubt, stop and ask the person. An update that did not happen is a nuisance; an edit that disappeared is why people stop updating.

# Releasing

1. Set the version in `package.json`, `package-lock.json`, `skills/holdfast-ui/SKILL.md`, `site/src/config.ts` and the two READMEs, and write the changelog. A test compares them.
2. Push to `main` and wait for CI.
3. Tag `v<version>` and publish a release. Tags are protected: a released version never changes, because `init` pins projects to its commit.
4. From an empty folder, run the commands the website shows.
