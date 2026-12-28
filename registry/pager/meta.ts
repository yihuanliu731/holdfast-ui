import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "pager",
  title: { en: "Pager", zh: "翻页" },
  summary: {
    en: "Page numbers or “load more”, with busy, failure and retry built in, and keyboard focus that stays put after the page turns.",
    zh: "页码翻页或「加载更多」，忙碌、失败、重试都带着，翻完页键盘焦点还在原地。",
  },
  group: "finish",
  requires: ["button", "select"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Page numbers when people jump around or come back to a spot.", zh: "需要跳页、或者下次还要找回某个位置时，用页码式。" },
    { en: "“Load more” for feeds that are read from the top.", zh: "从头往下看的动态流，用续载式。" },
  ],
  whenNotToUse: [
    { en: "A list short enough to show at once.", zh: "一屏能放下的短列表。" },
    { en: "`auto` on a page with a footer people need to reach. Leave it off.", zh: "页面底部有要点的内容时，不要开 `auto`。" },
  ],
  usage: `import { Pager } from "@/components/holdfast-ui/pager"

<Pager page={page} total={total} pageSize={20} onPageChange={setPage} busy={isFetching} />

<Pager hasMore={hasMore} loaded={items.length} onLoadMore={loadMore} busy={isFetching} error={error} auto />

// Two pagers on one page need different names:
<Pager labels={{ region: "Pages of comments" }} page={page} pageCount={8} onPageChange={setPage} />`,
  props: [{
    of: "Pager",
    items: [
      { name: "page", type: "number", description: { en: "Page numbers: the current page, from 1.", zh: "页码式：当前页，从 1 开始。" } },
      { name: "pageCount", type: "number", description: { en: "Page numbers: how many pages. Or give `total` and `pageSize`.", zh: "页码式：总页数。也可以传 `total` 和 `pageSize`。" } },
      { name: "total", type: "number", description: { en: "How many items there are in all.", zh: "一共多少条。" } },
      { name: "pageSize", type: "number", description: { en: "Page numbers: items on a page.", zh: "页码式：每页几条。" } },
      { name: "onPageChange", type: "(page: number) => void", description: { en: "Page numbers: asks for another page.", zh: "页码式：要换到哪一页。" } },
      { name: "pageSizeOptions", type: "number[]", description: { en: "Page numbers: lets the reader choose the page size.", zh: "页码式：让人自己选每页条数。" } },
      { name: "onPageSizeChange", type: "(pageSize: number) => void", description: { en: "Required with `pageSizeOptions`. Go back to page 1 here.", zh: "和 `pageSizeOptions` 一起传。一般在这里回到第 1 页。" } },
      { name: "hasMore", type: "boolean", description: { en: "Load more: there is another batch.", zh: "续载式：后面还有没有。" } },
      { name: "onLoadMore", type: "() => void", description: { en: "Load more: asks for the next batch. Set `busy` while it runs.", zh: "续载式：要下一批。请求期间把 `busy` 设为 true。" } },
      { name: "loaded", type: "number", description: { en: "Load more: items on screen.", zh: "续载式：已经显示了几条。" } },
      { name: "auto", type: "boolean", default: "false", description: { en: "Load more: loads when scrolled into view. The button stays.", zh: "续载式：滚到附近就自动加载，按钮照样保留。" } },
      { name: "busy", type: "boolean", default: "false", description: { en: "A request is running; presses are ignored.", zh: "请求中，这时按了不算。" } },
      { name: "error", type: "unknown", description: { en: "Why the last request failed.", zh: "上一次请求为什么失败。" } },
      { name: "onRetry", type: "() => void", description: { en: "Tries the failed request again.", zh: "把失败的请求再发一次。" } },
      { name: "labels", type: "Partial<typeof pagerLabels.en>", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层元素上。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "Moves through previous, the numbers, next and the page size.", zh: "依次经过上一页、页码、下一页、每页条数。" } },
    { keys: "Enter / Space", does: { en: "Turns the page or loads more. Focus stays in the pager.", zh: "翻页或加载更多，焦点留在翻页区。" } },
  ],
  reducedMotion: { en: "The highlight is on the new page at once, and the spinner stands still.", zh: "高亮直接到新的一页，转圈图标停住不转。" },
  knobs: [
    { prop: "mode", kind: "choice", options: ["pages", "more"], default: "pages", label: { en: "Kind", zh: "方式" } },
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "delay", kind: "range", min: 0, max: 3000, step: 100, unit: "ms", default: 500, label: { en: "Takes", zh: "耗时" } },
    { prop: "auto", kind: "toggle", default: false, label: { en: "Load on scroll", zh: "滚到底自动加载" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "The highlight slides to the page you pick, and the number rolls.", zh: "高亮滑到你点的那一页，数字滚过去。" } }, { version: "0.2.0", date: "2026-12-23", note: { en: "The current page is quieter. Load more: a fast second press no longer fetches a batch twice.", zh: "当前页码不再抢眼。加载更多：手快多点一下不会再取两遍。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
