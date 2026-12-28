import * as React from "react"
import { ImageViewer } from "@/registry/base-nova/components/holdfast-ui/image-viewer"
import { useAlbum } from "../../../../registry/image-viewer/demo"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Grows out of its thumbnail", "从缩略图里长出来"]

export default function ImageViewerScene() {
  const box = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState<number | null>(null)
  const images = useAlbum(open).slice(0, 6).map((image) => ({ ...image, caption: undefined }))
  return (
    <Scene className="size-full" play={async (s) => {
      await s.press("[data-thumb]:nth-child(2)")
      await s.wait(900)
      await s.drag("[data-slot=image-viewer-stage]", { x: -230 }, 480, 40)
      await s.wait(700)
      await s.drag("[data-slot=image-viewer-stage]", { x: -230 }, 480, 40)
      await s.wait(700)
      await s.drag("[data-slot=image-viewer-stage]", { x: -40, y: 110 }, 1000, 250)
      await s.wait(900)
      setOpen(null)
      await s.wait(500)
    }}>
      {/* A layer of its own, so that the pointer stays on top of the picture. */}
      <div ref={box} className="relative isolate grid size-full place-items-center px-8">
        <ImageViewer images={images} container={box} value={open} onValueChange={setOpen} className="[&>div]:grid-cols-3" />
      </div>
    </Scene>
  )
}
