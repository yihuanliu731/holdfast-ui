# Writing a component

`registry/async-button` is the pattern. Copy its shape, not just its style.

```
registry/<name>/component.tsx   what users install, one file
registry/<name>/demo.tsx        Playground (knobs arrive as props) and fixed scenes in `demos`
registry/<name>/meta.ts         the page, the .md, llms.txt and the Skill are generated from this
registry/<name>/e2e.ts          the behaviour this component promises
registry/lib/*                  shared pieces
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

**Scenes.** `normal` and `worst` are required, `empty` where it means something. `worst` holds the longest unbroken word, the longest sentence, and as many items as can really happen (1000 for lists). The shared checks in `tests/e2e/common.spec.ts` run over every scene: 320 px, 200% zoom, axe in light and dark, four difficult accents, reduced motion, 44 px targets.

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
