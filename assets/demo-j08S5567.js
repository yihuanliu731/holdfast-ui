const e=`import * as React from "react"

import { ImageViewer, type ViewerImage } from "@/registry/base-nova/components/holdfast-ui/image-viewer"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { pictures, sizes, usePaintings } from "./pictures"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const album: [keyof typeof pictures, [string, string], [string, string]][] = [
  ["dusk", ["A lighthouse on a cliff, its lamp lit, the sun going down", "悬崖上的灯塔亮着灯，太阳正落下去"], ["North head, ten minutes after sunset", "北岬，日落后十分钟"]],
  ["lake", ["A snowy mountain and its reflection in a lake", "雪山和它在湖里的倒影"], ["First light on the west face", "西坡照到第一缕光"]],
  ["dunes", ["Sand dunes with one bright and one dark side", "沙丘，一面亮一面暗"], ["Late afternoon, 41 degrees", "傍晚，41 度"]],
  ["ranges", ["Mountain ranges behind each other, mist between them", "一层层远山，中间有雾"], ["Seven ridges, counted from the hut", "从小屋数过去，七道山脊"]],
  ["night", ["A small boat at night, the moon on the water", "夜里的小船，月光洒在水面"], ["Waiting for the tide", "等涨潮"]],
  ["pots", ["A stoneware bottle with a twig, and a dark bowl", "插着枝条的陶瓶和一只深色的碗"], ["For the shop, second attempt", "给商店拍的，第二次"]],
  ["noon", ["The same lighthouse in bright daylight", "白天的同一座灯塔"], ["North head, the day after", "北岬，第二天"]],
]
/** The large ones are only painted when somebody opens one: that one and its neighbours. */
export function useAlbum(open: number | null = null) {
  const t = useT(), small = usePaintings(album.map(([name]) => name), "small")
  const large = usePaintings(open === null ? [] : [open, open + 1, open - 1].flatMap((i) => album[i % album.length]?.[0] ?? []), "large")
  return album.map(([name, alt, caption]): ViewerImage => ({ src: large(name), thumb: small(name), width: sizes[name][0], height: sizes[name][1], alt: t(...alt), caption: t(...caption) }))
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ limit = 6, captions = true }: { limit?: number; captions?: boolean }) {
  const [open, setOpen] = React.useState<number | null>(null)
  const images = useAlbum(open)
  return <ImageViewer className="max-w-lg" value={open} onValueChange={setOpen} images={captions ? images : images.map((image) => ({ ...image, caption: undefined }))} limit={limit} />
}

function Worst() {
  const t = useT(), images = useAlbum()
  const many = Array.from({ length: 60 }, (_, i) => images[i % images.length]!)
  const strange: ViewerImage[] = [
    { ...images[0]!, width: 2400, height: 300, alt: t("Very wide", "特别宽"), caption: t("The longest caption that anybody has ever written below a picture, with everything that can be seen in it, who took it, and what the weather was like on that day, and the day before.", "有人在一张图下面写过的最长的说明：图里能看见什么、是谁拍的、那天的天气怎么样、前一天的天气又怎么样，全都写在这里了，一个字也没有省。") },
    { ...images[3]!, width: 300, height: 1800, alt: "Donaudampfschifffahrtsgesellschaftskapitän", caption: "Donaudampfschifffahrtsgesellschaftskapitänsmützenabzeichenbefestigungsschraube" },
    { ...images[5]!, width: 48, height: 48, alt: t("Very small", "特别小") },
    { ...images[1]!, src: "/not-there.jpg", alt: t("Gone from the server", "服务器上已经没有了") },
  ]
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <ImageViewer images={many} limit={8} />
      <ImageViewer images={strange} />
      <ImageViewer className="max-w-40" images={images.slice(0, 1)} />
    </div>
  )
}

function One() {
  const [open, setOpen] = React.useState<number | null>(null)
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ImageViewer images={useAlbum(open)} limit={6} value={open} onValueChange={setOpen} />
      <output data-testid="open">{String(open)}</output>
    </div>
  )
}

function Opened() {
  const [open, setOpen] = React.useState<number | null>(1)
  return <ImageViewer className="max-w-lg" images={useAlbum(open)} value={open} onValueChange={setOpen} />
}

function Late() {
  const [first, second] = useAlbum()
  return <ImageViewer className="max-w-lg" images={[{ ...first!, src: "/late.svg" }, second!]} />
}

/** Opened from a link: which picture is known before the pictures are. */
function Link({ start = 2 }: { start?: number | null }) {
  const [open, setOpen] = React.useState<number | null>(start)
  const [here, setHere] = React.useState(0)
  const images = useAlbum()
  React.useEffect(() => { Object.assign(window, { setHere, setOpen }) }, [])
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ImageViewer images={images.slice(0, here)} value={open} onValueChange={setOpen} />
      <output data-testid="open">{String(open)}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  open: () => <Opened />,
  one: () => <One />,
  late: () => <Late />,
  link: () => <Link />,
}
`;export{e as default};
