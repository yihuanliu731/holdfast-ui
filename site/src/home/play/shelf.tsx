// Below the cast: the components as they come, live and in one colour, so that nobody takes this
// for a picture book. The top of them shows on the first screen, with the dachshund walking along it.
import { useT } from "../../lib/i18n"
import { COLUMNS } from "../wall"
import { Dachshund } from "./dachshund"

export function Shelf() {
  const t = useT()
  return (
    <section aria-label={t("Some of the components, live", "其中几个组件，都能用")} className="shelf">
      <div className="perch toon"><Dachshund /></div>
      <div className="columns">
        {(["numbers", "days", "decide"] as const).map((name) => <div key={name} className="column">{COLUMNS[name]()}</div>)}
      </div>
    </section>
  )
}
