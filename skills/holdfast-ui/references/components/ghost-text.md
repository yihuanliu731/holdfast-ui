# ghost-text

A text field that offers the rest of the sentence in grey when the hand rests. Tab takes it, and the grey turns solid from left to right.

Use it for: Replies, notes and descriptions where many sentences end in a way that can be guessed. You have something that can continue a text: a model, or your own list of stock phrases.
Use something else for: A choice from a fixed list. Use `search-select`. A chat box with attachments and commands. Use `prompt-box`.

```tsx
import { GhostText } from "@/components/holdfast-ui/ghost-text"
import { FormRow } from "@/components/holdfast-ui/form-row"

const [text, setText] = useState("")

<FormRow label="Reply">
  {(control) => (
    <GhostText
      {...control}
      value={text}
      onValueChange={setText}
      // Answer with the new part only, or null.
      suggest={async (text, { signal }) => {
        const res = await fetch("/api/continue", { method: "POST", body: text, signal })
        return res.ok ? res.text() : null
      }}
    />
  )}
</FormRow>
```

GhostText: `suggest` (text: string, { signal }) => Promise<string | null>; `value` string; `defaultValue` string = ""; `onValueChange` (value: string) => void; `delay` number = 350; `label` string; `rows` number = 3; `maxRows` number = 8; `labels` { offer, accept, tap }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/ghost-text.md
