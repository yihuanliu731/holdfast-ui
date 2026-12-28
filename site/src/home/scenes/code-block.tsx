import * as React from "react"
import { Terminal } from "@/registry/base-nova/components/holdfast-ui/code-block"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["Tidies up when the run ends", "跑完自己收拾干净"]

const ok = "\x1b[32m✓\x1b[0m", no = "\x1b[31m✗\x1b[0m"
const lines = [
  "\x1b[1mvitest run\x1b[0m",
  "\x1b[2mcollecting tests\x1b[0m",
  "",
  ...Array.from({ length: 40 }, (_, i) => (i === 17 ? `${no} src/quote/rates-18.test.ts  \x1b[31mfailed\x1b[0m` : `${ok} src/quote/rates-${i + 1}.test.ts \x1b[2m${20 + ((i * 37) % 180)} ms\x1b[0m`)),
  "",
  "Files  \x1b[32m39 passed\x1b[0m  \x1b[31m1 failed\x1b[0m",
]

export default function CodeBlockScene() {
  const [shown, setShown] = React.useState(lines.length)
  const [round, setRound] = React.useState(0)
  return (
    <Scene className="grid size-full place-items-center px-5" play={async (s) => {
      await s.wait(1200)
      setRound((n) => n + 1)
      setShown(0)
      await s.wait(500)
      for (let n = 2; n <= lines.length + 1; n += 2) {
        setShown(Math.min(n, lines.length))
        await s.wait(110)
      }
      // The end: the middle folds away by itself. Then off to where it went wrong.
      await s.wait(2200)
      await s.press("[data-slot=terminal-map]")
      await s.wait(2400)
    }}>
      <div className="w-full max-w-md">
        <Round round={round}>
          <Terminal command="pnpm vitest run" output={lines.slice(0, shown).join("\n")} exitCode={shown === lines.length ? 1 : undefined} maxHeight={220} />
        </Round>
      </div>
    </Scene>
  )
}
