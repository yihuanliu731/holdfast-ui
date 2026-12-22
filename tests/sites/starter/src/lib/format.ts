export const formatMoney = (amount: number) => `¥${amount.toLocaleString("zh-CN")}`

/** `2026-12-05` → `2026年12月5日` */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return `${y}年${m}月${d}日`
}
