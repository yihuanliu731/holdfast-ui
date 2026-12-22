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
npx tsc -p .
HF_PORT=<yours> HF_ONLY=<name> npx playwright test registry/<name> tests/e2e/common.spec.ts
```
