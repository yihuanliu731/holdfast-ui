# page-settings

Settings in groups, listed on the left while the page scrolls. Each group shows its Save button once something in it was changed; the danger zone asks first, and so does leaving with something unsaved.

Use it for: Many small choices that have little to do with each other.
Use something else for: Creating or editing one thing: use `page-form`. A single switch that applies at once: put it where it is used.

```tsx
import { PageSettings, SettingsGroup, DangerZone, DangerAction } from "@/components/holdfast-ui/page-settings"
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Checkbox } from "@/components/ui/checkbox"

const [saved, setSaved] = useState(true)
const [digest, setDigest] = useState(saved)

<PageSettings title="Settings">
  <SettingsGroup title="Email" dirty={digest !== saved} onSave={async () => { await api.save({ digest }); setSaved(digest) }}>
    <FormRow label="Weekly digest" labelPosition="apart">{(control) => <Checkbox {...control} checked={digest} onCheckedChange={setDigest} />}</FormRow>
  </SettingsGroup>
  <DangerZone>
    <DangerAction title="Delete workspace" actionLabel="Delete workspace" ask={{ title: "Delete the workspace?", consequences: ["12 projects", "Access for 4 teammates"] }} run={api.remove} />
  </DangerZone>
</PageSettings>
```

PageSettings: `title` ReactNode; `description` ReactNode; `outline` boolean = false; `labels` { groups }; `children` ReactNode; `className` string

SettingsGroup: `title` ReactNode; `description` ReactNode; `dirty` boolean; `onSave` () => unknown; `id` string; `onReset` () => void; `children` ReactNode; `labels` { save, pending, success, error, discard, unsaved, failed }; `className` string

DangerZone: `children` ReactNode; `labels` { danger }; `className` string

DangerAction: `title` ReactNode; `description` ReactNode; `actionLabel` string; `ask` { title, description?, consequences?, confirmText? }; `run` () => unknown

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/page-settings.md
