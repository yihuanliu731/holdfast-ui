import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "image-viewer",
  title: { en: "Image viewer", zh: "看大图" },
  summary: {
    en: "A picture grows out of its thumbnail and flies back into it. Swipe to the next one, zoom with the wheel, two fingers or a double press, and pull it down to put it away.",
    zh: "大图从缩略图的位置长出来，关掉时飞回原位。左右滑切换，滚轮、双指、双击缩放，往下一拉就收起。",
  },
  group: "show",
  requires: ["button", "dialog"],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "Photos that people want to see large: products, damage reports, an album.", zh: "要放大看的照片：商品图、现场照片、相册。" },
    { en: "Details matter, so they need to get closer than the screen allows.", zh: "细节重要，需要放得比屏幕还大。" },
  ],
  whenNotToUse: [
    { en: "Two versions of the same picture. Use `compare-slider`.", zh: "同一张图的两个版本，用 `compare-slider`。" },
    { en: "Pictures that only decorate the page. Leave them where they are.", zh: "只是装饰页面的图，不用能点开。" },
  ],
  usage: `import { ImageViewer } from "@/components/holdfast-ui/image-viewer"

<ImageViewer
  limit={6}
  images={photos.map((p) => ({ src: p.url, thumb: p.small, width: p.width, height: p.height, alt: p.alt, caption: p.note }))}
/>`,
  props: [{
    of: "ImageViewer",
    items: [
      { name: "images", type: "{ src, alt, width, height, thumb?, caption? }[]", description: { en: "`width` and `height` are the real size, so the place is kept before the picture is there. `thumb` is a small version with the same crop.", zh: "`width`、`height` 是原图尺寸，图没到之前先把位置留好。`thumb` 是同样裁切的小图。" } },
      { name: "value", type: "number | null", description: { en: "Which one is open, counted from 0, when you keep it yourself. It may be there before the pictures are: the viewer opens when they come.", zh: "正打开第几张，从 0 数，自己管理时传。图片还没到也可以先传，等图到了再打开。" } },
      { name: "defaultValue", type: "number | null", default: "null", description: { en: "Which one is open at the start otherwise.", zh: "不自己管理时，一开始打开第几张。" } },
      { name: "onValueChange", type: "(value: number | null) => void", description: { en: "On opening, on every turn, and with `null` on closing.", zh: "打开、每次切换时调用，关闭时传 `null`。" } },
      { name: "limit", type: "number", description: { en: "How many thumbnails there are at most. The last one says how many more.", zh: "最多显示几张缩略图，最后一张上写还有几张。" } },
      { name: "container", type: "RefObject<HTMLElement>", description: { en: "Opens inside this element instead of over the whole window. The page around it stays usable.", zh: "只在这个元素里打开，不盖住整个窗口，外面照样能用。" } },
      { name: "labels", type: "{ open, more, title, close, previous, next, fit, strip, failed, retry }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter / Space", does: { en: "On a thumbnail: opens the picture.", zh: "在缩略图上：打开大图。" } },
    { keys: "← →", does: { en: "Previous and next picture.", zh: "上一张、下一张。" } },
    { keys: "Home / End", does: { en: "First and last picture.", zh: "第一张、最后一张。" } },
    { keys: "+ − 0", does: { en: "Larger, smaller, fit to the screen.", zh: "放大、缩小、恢复到适合屏幕。" } },
    { keys: "Escape", does: { en: "Closes, and the focus is on the thumbnail of the picture that was open. During a drag: puts the picture back.", zh: "关闭，焦点回到刚才那张的缩略图。拖动时：图片回到原位。" } },
  ],
  reducedMotion: { en: "Pictures open, turn and zoom at once. Dragging still follows the hand.", zh: "打开、切换、缩放都直接到位，拖动照样跟手。" },
  knobs: [
    { prop: "limit", kind: "range", min: 1, max: 7, step: 1, default: 6, label: { en: "Thumbnails", zh: "缩略图数" } },
    { prop: "captions", kind: "toggle", default: true, label: { en: "Captions", zh: "说明文字" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
