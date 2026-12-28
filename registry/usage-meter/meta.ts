import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "usage-meter",
  title: { en: "Usage meter", zh: "用量条" },
  summary: {
    en: "How much of a limit is used, and by what. Point at a part and it lifts out of the bar while the number turns to its own. Past the limit, the bar comes out of its frame and says by how much.",
    zh: "额度用了多少、分别用在哪。指到某一类，它就从条上抬起来，数字滚成它的数；用超了，条会顶出边框，并写明超了多少。",
  },
  group: "show",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Storage, seats, credits, requests: anything with a limit people pay for.", zh: "存储、席位、点数、请求次数：凡是有上限、要花钱的。" },
    { en: "When the next question is what to clean up.", zh: "看完就要决定清理哪一类的时候。" },
  ],
  whenNotToUse: [
    { en: "Something that comes to its end, such as an upload. Use a progress bar.", zh: "会走到头的事，比如上传，用进度条。" },
    { en: "Parts without a limit. Use a plain list with numbers.", zh: "没有上限、只是分几类时，列出数字就够了。" },
  ],
  usage: `import { Button } from "@/components/ui/button"
import { UsageMeter } from "@/components/holdfast-ui/usage-meter"

<UsageMeter
  label="Storage"
  limit={100}
  unit=" GB"
  parts={[{ key: "photos", label: "Photos", value: 31.2 }, { key: "videos", label: "Videos", value: 24.6 }]}
  note="Starts again on 1 January"
  action={<Button size="sm">Get more</Button>}
/>`,
  props: [{
    of: "UsageMeter",
    items: [
      { name: "label", type: "string", description: { en: "What the limit is for.", zh: "什么东西的额度。" } },
      { name: "limit", type: "number", description: { en: "The length of the bar.", zh: "上限，也就是整条的长度。" } },
      { name: "parts", type: "{ key; label; value }[]", description: { en: "One to five. The colours follow the order.", zh: "一到五类，颜色按顺序来。" } },
      { name: "unit", type: "string", description: { en: "Written after every number, with the space you want: ` GB`.", zh: "跟在每个数后面，要空格就自己带上，比如 ` GB`。" } },
      { name: "format", type: "(value: number) => string", default: "one decimal at most", description: { en: "Writes a number, without the unit.", zh: "数字怎么写，不含单位。" } },
      { name: "look", type: '"bar" | "cells"', default: '"bar"', description: { en: "One bar, or a row of small cells that fill one by one.", zh: "一整条，或几十个逐格填满的小格。" } },
      { name: "warnAt", type: "number", default: "0.85", description: { en: "From which share on it says that little is left.", zh: "用到几成开始提醒快用完了。" } },
      { name: "note", type: "ReactNode", description: { en: "A few words below, for example when it starts again.", zh: "下方的一句话，比如什么时候重置。" } },
      { name: "action", type: "ReactNode", description: { en: "One button below, for example to get more.", zh: "下方的一个按钮，比如升级。" } },
      { name: "onPartPress", type: "(key: string) => void", description: { en: "Makes the names of the parts pressable, for example to open that part.", zh: "让每一类都能点，比如点进去看明细。" } },
      { name: "labels", type: "{ of, left, low, full, over, share, empty }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "With `onPartPress`: from part to part. The focus lifts a part out as the mouse does.", zh: "传了 `onPartPress` 时，逐类移动；焦点到哪，哪一段就抬起来。" } },
    { keys: "Enter / Space", does: { en: "Opens the part.", zh: "打开这一类。" } },
  ],
  reducedMotion: { en: "Parts, cells and numbers change at once.", zh: "条、小格和数字都直接变，不滚动。" },
  knobs: [
    { prop: "used", kind: "range", min: 0, max: 130, step: 1, unit: "%", default: 72, label: { en: "Used", zh: "已用" } },
    { prop: "look", kind: "choice", options: ["bar", "cells"], default: "bar", label: { en: "Look", zh: "样子" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
