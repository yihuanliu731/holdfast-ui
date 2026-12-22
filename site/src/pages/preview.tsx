// One example alone, for the 320 px frame.
import * as React from "react"
import { useT } from "../lib/i18n"
import type { ComponentData } from "../lib/registry"
import { useAccent } from "../lib/theme"
import { readState, Scene } from "../parts/example"

export default function Preview({ data }: { data: ComponentData }) {
  const t = useT()
  const [state, setState] = React.useState(() => readState(data.meta.knobs, ""))
  React.useEffect(() => setState(readState(data.meta.knobs, location.search)), [data])
  useAccent(state.accent)
  // A whole page brings its own main area and heading.
  if (data.meta.group === "page") return <Scene data={data} scene={state.scene} values={state.values} />
  return (
    <main className="flex min-h-dvh flex-wrap items-center justify-center gap-3 p-4">
      <h1 className="sr-only">{data.meta.name}: {t("preview", "预览")}</h1>
      <Scene data={data} scene={state.scene} values={state.values} />
    </main>
  )
}
