import type { ReactNode } from "react"

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.45)] flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-[10px] w-[440px] p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[16px] font-semibold">{title}</h3>
          <span className="cursor-pointer text-[#999] text-xl" onClick={onClose}>
            ×
          </span>
        </div>
        {children}
      </div>
    </div>
  )
}
