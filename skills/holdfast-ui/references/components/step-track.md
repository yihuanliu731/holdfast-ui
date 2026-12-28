# step-track

Shows where somebody is in a form of several steps. Going on, the colour runs along the line and opens the next dot. Without room for a row it becomes one line that opens.

Use it for: Three to eight steps that people fill in one after the other: opening an account, an order, a request. When going back to change something is normal.
Use something else for: Work a machine does by itself. Use `run-timeline`. Pages that can be visited in any order. Those are tabs.

```tsx
import { StepTrack } from "@/components/holdfast-ui/step-track"

<StepTrack
  current={step}
  onStepSelect={setStep}
  steps={[
    { id: "account", title: "Account" },
    { id: "papers", title: "Papers", description: "3 of 5 uploaded", progress: 0.6 },
    { id: "review", title: "Review" },
  ]}
/>
```

StepTrack: `steps` Step[]; `current` string | null; `onStepSelect` (id: string) => void; `canSelect` (step: Step, index: number) => boolean = steps behind; `orientation` "horizontal" | "vertical" = "horizontal"; `labels` { steps, place, now, finished, ahead, done, current, todo, error, skipped }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/step-track.md
