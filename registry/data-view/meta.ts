import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "data-view",
  title: { en: "Data view", zh: "数据区" },
  summary: {
    en: "A region that shows fetched data through loading, refreshing, failing and being empty, and never clears what you were reading because a later request failed.",
    zh: "放请求回来的数据：加载、刷新、失败、为空都各有交代，后面的请求失败了，正在看的内容也不会被清掉。",
  },
  group: "finish",
  requires: ["button", "skeleton"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Lists, tables and panels that wait on a server.", zh: "要等服务器返回的列表、表格、面板。" },
    { en: "Screens that refresh or poll while someone is reading them.", zh: "有人正看着、同时还在刷新或轮询的页面。" },
  ],
  whenNotToUse: [
    { en: "One click that saves or sends. Use `async-button`.", zh: "点一下保存或发送这类事，用 `async-button`。" },
    { en: "Data that is already on the page. Render it directly.", zh: "数据已经在页面上了，直接渲染就行。" },
  ],
  usage: `import { DataView, useAsyncData } from "@/components/holdfast-ui/data-view"

const members = useAsyncData((signal) => api.members(query, { signal }), [query])

<DataView {...members} filtered={query !== ""} onClearFilters={() => setQuery("")}>
  {(list) => <MemberList list={list} />}
</DataView>

// Polling shows no sign of itself:
useEffect(() => {
  const timer = setInterval(() => void members.reload({ background: true }), 30_000)
  return () => clearInterval(timer)
}, [members.reload])

// With TanStack Query:
// it has no "failures in a row", so count them where the request is made.
const failures = useRef(0)
const q = useQuery({
  queryKey: ["members", query],
  queryFn: async ({ signal }) => {
    try {
      const list = await api.members(query, { signal })
      failures.current = 0
      return list
    } catch (error) {
      failures.current += 1
      throw error
    }
  },
  placeholderData: keepPreviousData,
  retry: false,
})

<DataView
  status={q.isPending ? "loading" : q.isError ? "error" : "ready"}
  data={q.data}
  // If you also set refetchInterval, leave those fetches out of this flag.
  refreshing={q.isFetching}
  error={q.error}
  attempt={failures.current}
  failedAt={q.errorUpdatedAt}
  onRetry={() => void q.refetch()}
>
  {(list) => <MemberList list={list} />}
</DataView>`,
  props: [{
    of: "DataView",
    items: [
      { name: "status", type: '"loading" | "ready" | "error"', description: { en: "Where the first load stands.", zh: "第一次加载到哪一步了。" } },
      { name: "data", type: "T | undefined", description: { en: "Once defined, it stays on screen.", zh: "一旦有值，就一直留在屏幕上。" } },
      { name: "children", type: "(data: T) => ReactNode", description: { en: "Draws the data.", zh: "怎么画这些数据。" } },
      { name: "isEmpty", type: "boolean | (data: T) => boolean", description: { en: "Without it, an empty array counts as empty.", zh: "不传时，空数组算空。" } },
      { name: "filtered", type: "boolean", default: "false", description: { en: "A filter is narrowing the result, so an empty one means “no matches”.", zh: "正在筛选时传 true，空结果就说「没有符合条件的」。" } },
      { name: "onClearFilters", type: "() => void", description: { en: "Offers a way out of “no matches”.", zh: "给「筛选后没有」一个清除筛选的入口。" } },
      { name: "refreshing", type: "boolean", default: "false", description: { en: "A request the reader should know about is running.", zh: "有一个需要让人知道的请求在跑。" } },
      { name: "error", type: "unknown", description: { en: "Why the last request failed.", zh: "上一次请求为什么失败。" } },
      { name: "attempt", type: "number", default: "0", description: { en: "Failures in a row. From two on, the message says so.", zh: "连续失败了几次。两次起会写出来。" } },
      { name: "failedAt", type: "number", description: { en: "When the last one failed, in milliseconds.", zh: "最后一次失败的时间（毫秒）。" } },
      { name: "onRetry", type: "() => void", description: { en: "Shows a retry button next to the failure.", zh: "传了就在失败提示旁边给重试按钮。" } },
      { name: "skeleton", type: "ReactNode", description: { en: "Stands in for the content during the first load.", zh: "第一次加载时的占位。" } },
      { name: "empty", type: "ReactNode", description: { en: "Replaces “nothing here yet”, for example with the next step.", zh: "换掉「这里还没有内容」，比如放上下一步怎么做。" } },
      { name: "labels", type: "Partial<typeof dataViewLabels.en>", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层元素上。" } },
    ],
  }],
  keyboard: [{ keys: "Enter / Space", does: { en: "Retries or clears the filters. When the button goes away, focus stays on the data region.", zh: "重试或清除筛选。按钮消失后，焦点留在数据区。" } }],
  reducedMotion: { en: "No light passes, and the content is simply there.", zh: "没有光扫过，内容直接出现。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["flaky", "success", "failure", "empty"], default: "flaky", label: { en: "Server", zh: "接口" } },
    { prop: "delay", kind: "range", min: 0, max: 5000, step: 100, unit: "ms", default: 900, label: { en: "Takes", zh: "耗时" } },
  ],
  credits: [{ name: "60fps feedback-states checklist", url: "https://60fps.design", note: { en: "Which states exist and what each one owes the reader.", zh: "有哪些状态、每种该交代什么。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "A light passes over the placeholder and the refresh line, and an answer that was waited for comes in. The retry button keeps its width.", zh: "占位和刷新条有光扫过，等来的内容浮现出来。重试按钮宽度不变。" } }, { version: "0.2.0", date: "2026-12-23", note: {en: "New look for the notice above old data.", zh: "旧数据上方的提示换了样子。"} }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
