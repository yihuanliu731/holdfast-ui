import { useEffect, useState } from "react"
import { api, type Member, type Role } from "../api"
import { Dropdown } from "../components/Dropdown"
import { Modal } from "../components/Modal"
import { Tag } from "../components/Tag"
import { Link } from "../router"

const roles: Role[] = ["管理员", "运营", "财务"]

export function Members() {
  const [list, setList] = useState<Member[]>([])
  const [keyword, setKeyword] = useState("")
  const [role, setRole] = useState("全部角色")
  const [inviting, setInviting] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", role: "运营" as Role })
  const [formError, setFormError] = useState("")

  const load = () => api.members().then(setList)
  useEffect(() => {
    load()
  }, [])

  const shown = list.filter((m) => (m.name.includes(keyword) || m.email.includes(keyword)) && (role === "全部角色" || m.role === role))

  async function invite() {
    if (!form.name.trim()) return setFormError("请输入姓名")
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setFormError("邮箱格式不对")
    if (list.some((m) => m.email === form.email)) return setFormError("这个邮箱已经在团队里了")
    await api.invite(form)
    setInviting(false)
    setForm({ name: "", email: "", role: "运营" })
    setFormError("")
    load()
  }

  async function remove(m: Member) {
    if (!window.confirm(`确定要删除 ${m.name} 吗？`)) return
    await api.removeMember(m.id)
    load()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">成员管理</h2>
        <button className="bg-[#2563eb] text-white text-sm rounded-md px-4 h-9" onClick={() => setInviting(true)}>
          邀请成员
        </button>
      </div>
      <div className="flex gap-3 mb-3">
        <input className="border border-[#d9d9d9] rounded px-3 h-8 text-sm w-[260px] bg-white" placeholder="搜索姓名或邮箱" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <Dropdown value={role} options={["全部角色", ...roles]} onChange={setRole} />
      </div>
      <div className="bg-white rounded-lg border border-[#e5e7eb]">
        <table className="w-full text-sm">
          <thead className="bg-[#fafafa] text-left text-[#666]">
            <tr>
              <th className="p-3">姓名</th>
              <th>邮箱</th>
              <th>角色</th>
              <th>状态</th>
              <th>加入时间</th>
              <th className="w-[120px]">操作</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((m) => (
              <tr key={m.id} className="border-t border-[#f0f0f0] hover:bg-[#fafcff]">
                <td className="p-3">
                  <Link to={`/members/${m.id}`} className="text-[#2563eb]">
                    {m.name}
                  </Link>
                </td>
                <td>{m.email}</td>
                <td>{m.role}</td>
                <td>
                  <Tag>{m.status}</Tag>
                </td>
                <td>{m.joinedAt}</td>
                <td>
                  <button className="text-[#ff4d4f] text-xs" onClick={() => remove(m)}>
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <div className="p-8 text-center text-[#bbb] text-sm">暂无数据</div>}
      </div>

      {inviting && (
        <Modal title="邀请新成员" onClose={() => setInviting(false)}>
          <label className="block text-sm mb-3">
            姓名
            <input className="block w-full border border-[#ccc] rounded-[4px] h-9 px-2 mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block text-sm mb-3">
            邮箱
            <input className="block w-full border border-[#ccc] rounded-[4px] h-9 px-2 mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <div className="text-sm mb-3">
            <div className="mb-1">角色</div>
            <Dropdown value={form.role} options={roles} onChange={(r) => setForm({ ...form, role: r as Role })} />
          </div>
          {formError && <div className="text-[#e11d48] text-[13px] mb-2">{formError}</div>}
          <div className="flex justify-end gap-2 mt-5">
            <button className="px-4 h-8 text-sm border border-[#ddd] rounded" onClick={() => setInviting(false)}>
              取消
            </button>
            <button className="px-4 h-8 text-sm bg-[#1677ff] text-white rounded" onClick={invite}>
              发送邀请
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
