# code-input

A code of 4 to 8 characters. When the last one is in, the cells gather into one strip while it is checked. Right, and the strip turns green; wrong, and they spring apart, empty, ready for the next try.

Use it for: A code from a text message, an email or an authenticator app. Short codes that people copy from somewhere: vouchers, pairing codes.
Use something else for: Passwords, and codes whose length varies. Use shadcn/ui `input`. Long keys that nobody types. One field to paste into is enough.

```tsx
import { CodeInput } from "@/components/holdfast-ui/code-input"
import { FormRow } from "@/components/holdfast-ui/form-row"

<CodeInput
  group={3}
  autoFocus
  onComplete={(code) => api.verify(code)}   // false, or an error: try again
  onResend={() => api.sendCode()}
/>

// In a form the row has the name:
<FormRow label="Invite code" error={error}>
  {(control) => <CodeInput {...control} name="invite" />}
</FormRow>
```

CodeInput: `label` string; `length` number = 6; `group` number = 0; `accept` "digits" | "alphanumeric" = "digits"; `value` string; `defaultValue` string; `onValueChange` (value: string) => void; `onComplete` (code: string) => unknown; `onResend` () => unknown; `resendAfter` number = 30; `name` string; `autoFocus` boolean; `disabled` boolean = false; `labels` { name, checking, right, wrong, resend, wait, sent, unsent }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/code-input.md
