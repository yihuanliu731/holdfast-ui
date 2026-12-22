const colors: Record<string, string> = {
  在职: "bg-[#e6f7e9] text-[#1a7f37]",
  停用: "bg-[#f2f2f2] text-[#888]",
  待付款: "bg-[#fff7e6] text-[#d46b08]",
  已付款: "bg-[#e6f4ff] text-[#0958d9]",
  已发货: "bg-[#f6ffed] text-[#389e0d]",
}

export function Tag({ children }: { children: string }) {
  return <span className={`inline-block px-2 py-[1px] rounded-[3px] text-xs ${colors[children] ?? "bg-gray-100"}`}>{children}</span>
}
