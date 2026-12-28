import { CompareSlider } from "@/registry/base-nova/components/holdfast-ui/compare-slider"
import { usePaintings } from "../../../../registry/image-viewer/pictures"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The seam bends when you pull", "拖快了中缝会弯"]

export default function CompareSliderScene() {
  const t = useT(), painted = usePaintings(["noon", "dusk"], "large")
  return (
    <Scene className="size-full" play={async (s) => {
      await s.drag("[data-seam]", { x: -190 }, 520, 420)
      await s.drag("[data-seam]", { x: 250 }, 620, 500)
      await s.drag("[data-seam]", { x: -60 }, 420, 60)
      await s.drag("[data-seam]", { x: -40 }, 1200, 200)
      await s.wait(900)
    }}>
      <CompareSlider
        data-seam
        className="h-full rounded-none"
        label={t("The lighthouse at noon and at dusk", "灯塔，正午和黄昏")}
        labels={{ before: t("Noon", "正午"), after: t("Dusk", "黄昏") }}
        before={<img src={painted("noon")} alt="" className="object-cover object-right" />}
        after={<img src={painted("dusk")} alt="" className="object-cover object-right" />}
      />
    </Scene>
  )
}
