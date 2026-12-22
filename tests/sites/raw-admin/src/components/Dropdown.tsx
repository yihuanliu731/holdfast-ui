import { useState } from "react"

export function Dropdown({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative inline-block">
      <button type="button" className="border border-[#d9d9d9] bg-white rounded px-3 h-8 text-sm min-w-[110px] text-left" onClick={() => setOpen(!open)}>
        {value} <span className="float-right text-[#bbb]">▾</span>
      </button>
      {open && (
        <div className="absolute left-0 top-9 bg-white border border-[#eee] rounded-md shadow-lg z-10 min-w-full">
          {options.map((o) => (
            <div
              key={o}
              className={`px-3 py-1.5 text-sm cursor-pointer hover:bg-[#f0f5ff] whitespace-nowrap ${o === value ? "text-[#2563eb]" : ""}`}
              onClick={() => {
                onChange(o)
                setOpen(false)
              }}
            >
              {o}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
