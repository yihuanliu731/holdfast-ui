import { useEffect, useState } from "react"
import { api, type Settings as Data } from "../api"
import { Dropdown } from "../components/Dropdown"

export function Settings() {
  const [data, setData] = useState<Data>()
  const [message, setMessage] = useState("")

  useEffect(() => {
    api.settings().then(setData)
  }, [])

  if (!data) return null

  async function save() {
    if (!data!.company.trim()) return setMessage("公司名称不能为空")
    await api.saveSettings(data!)
    setMessage("设置已保存")
  }

  return (
    <div className="max-w-[640px]">
      <h2 className="text-xl font-bold mb-4">设置</h2>
      <div className="bg-white rounded-lg p-6 space-y-4 shadow-md text-sm">
        <label className="block">
          公司名称
          <input className="block mt-1 w-[520px] border border-[#d1d5db] rounded-md px-3 py-2" value={data.company} onChange={(e) => setData({ ...data, company: e.target.value })} />
        </label>
        <label className="block">
          客服邮箱
          <input className="block mt-1 w-[520px] border border-[#d1d5db] rounded-md px-3 py-2" value={data.contact} onChange={(e) => setData({ ...data, contact: e.target.value })} />
        </label>
        <div>
          <div className="mb-1">结算币种</div>
          <Dropdown value={data.currency} options={["人民币", "美元", "港币"]} onChange={(currency) => setData({ ...data, currency })} />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={data.notify} onChange={(e) => setData({ ...data, notify: e.target.checked })} />
          新订单邮件通知
        </label>
        <div className="flex items-center gap-3 pt-2">
          <button className="bg-[#111827] text-white rounded px-5 py-2" onClick={save}>
            保存设置
          </button>
          {message && <span className="text-[#6b7280]">{message}</span>}
        </div>
      </div>
    </div>
  )
}
