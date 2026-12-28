import * as React from "react"
import { SessionTide } from "@/registry/base-nova/components/holdfast-ui/session-tide"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["One press and the tide goes out", "按一下，潮水退去"]

export default function SessionTideScene() {
  const t = useT()
  // Far away until the film begins, so that the card can come up while somebody watches.
  const [endsAt, setEndsAt] = React.useState(Number.MAX_SAFE_INTEGER)
  return (
    <Scene className="size-full" play={async (s) => {
      setEndsAt(Date.now() + 14_000)
      await s.wait(6500)
      await s.press("[data-slot=session-tide] button")
      await s.wait(3600)
      setEndsAt(Number.MAX_SAFE_INTEGER)
      await s.wait(900)
    }}>
      <SessionTide
        className="absolute"
        endsAt={endsAt}
        warnAt={24_000}
        title={t("Your seats are held", "座位为您留着")}
        onExtend={async () => {
          await new Promise((done) => setTimeout(done, 700))
          return Date.now() + 10 * 60_000
        }}
      />
    </Scene>
  )
}
