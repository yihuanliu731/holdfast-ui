# code-block

Code with a copy button and marked lines, and a terminal that follows the output, then folds the middle of a long run and marks the error lines.

Use it for: Code somebody will read or copy. A command an agent runs, whose output arrives bit by bit and can be very long.
Use something else for: Two versions of a file. Use `diff-review`. Code inside an answer written in Markdown. `answer-stream` draws it already. A command that waits for a yes. Use `approval-card`.

```tsx
import { CodeBlock, Terminal } from "@/components/holdfast-ui/code-block"

function Result({ source, output, exitCode, stop }: { source: string; output: string; exitCode?: number; stop: () => Promise<void> }) {
  return (
    <>
      <CodeBlock filename="quote.ts" language="ts" code={source} highlight={[3, "5-8"]} />
      <Terminal command="pnpm test" output={output} exitCode={exitCode} onStop={stop} />
    </>
  )
}
```

CodeBlock: `code` string; `language` string; `filename` string; `highlight` (number | string)[]; `wrap` boolean = false; `lines` ReactNode[]; `maxHeight` number; `labels` object

Terminal: `command` string; `output` string; `exitCode` number; `startedAt` number; `endedAt` number; `onStop` () => unknown; `maxHeight` number = 320; `labels` object

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/code-block.md
