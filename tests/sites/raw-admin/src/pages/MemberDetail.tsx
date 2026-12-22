import { useEffect, useState } from "react"
import { api, type Member, type Role } from "../api"
import { Dropdown } from "../components/Dropdown"
import { Modal } from "../components/Modal"
import { Tag } from "../components/Tag"
import { Link } from "../router"

export function MemberDetail({ id }: { id: string }) {
  const [member, setMember] = useState<Member>()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState("")
  const [role, setRole] = useState<Role>("运营")
  const [disabling, setDisabling] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.member(id).then((m) => setMember(m))
  }, [id])

  if (!member) return <div />

  async function save() {
    if (!name.trim()) return
    const next = await api.updateMember(id, { name: name.trim(), role })
    setMember(next)
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  async function toggle() {
    const next = await api.updateMember(id, { status: member!.status === "在职" ? "停用" : "在职" })
    setMember(next)
    setDisabling(false)
  }

  return (
    <div>
      <Link to="/members" className="text-sm text-[#888]">
        ← 返回成员列表
      </Link>
      {saved && <div className="mt-3 bg-[#f0fdf4] border border-[#bbf7d0] text-[#15803d] text-sm rounded px-3 py-2">已保存</div>}
      <div className="bg-white rounded-2xl p-6 mt-3 shadow">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#6366f1] text-white flex items-center justify-center text-xl">{member.name[0]}</div>
          <div>
            <h2 className="text-lg font-bold">{member.name}</h2>
            <div className="text-[#999] text-sm">{member.email}</div>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              className="border border-[#6366f1] text-[#6366f1] rounded-full px-5 py-1 text-sm"
              onClick={() => {
                setName(member.name)
                setRole(member.role)
                setEditing(true)
              }}
            >
              编辑资料
            </button>
            <button className="bg-[#fee2e2] text-[#b91c1c] rounded-full px-5 py-1 text-sm" onClick={() => (member.status === "在职" ? setDisabling(true) : toggle())}>
              {member.status === "在职" ? "停用账号" : "恢复账号"}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6 text-sm">
          <div>
            <div className="text-[#aaa]">角色</div>
            {member.role}
          </div>
          <div>
            <div className="text-[#aaa]">状态</div>
            <Tag>{member.status}</Tag>
          </div>
          <div>
            <div className="text-[#aaa]">加入时间</div>
            {member.joinedAt}
          </div>
        </div>
      </div>

      {editing && (
        <Modal title="编辑资料" onClose={() => setEditing(false)}>
          <label className="block text-sm mb-3">
            姓名
            <input className="block w-full border rounded h-9 px-2 mt-1 border-gray-300" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <div className="text-sm">
            <div className="mb-1">角色</div>
            <Dropdown value={role} options={["管理员", "运营", "财务"]} onChange={(r) => setRole(r as Role)} />
          </div>
          <div className="flex justify-end gap-2 mt-5">
            <button className="text-sm px-3" onClick={() => setEditing(false)}>
              取消
            </button>
            <button className="bg-[#6366f1] text-white rounded-lg px-4 py-1.5 text-sm" onClick={save}>
              保存
            </button>
          </div>
        </Modal>
      )}
      {disabling && (
        <Modal title="停用账号" onClose={() => setDisabling(false)}>
          <p className="text-sm text-[#555]">停用后 {member.name} 将无法登录，确定吗？</p>
          <div className="flex justify-end gap-2 mt-5">
            <button className="text-sm px-3" onClick={() => setDisabling(false)}>
              取消
            </button>
            <button className="bg-[#dc2626] text-white rounded px-4 py-1.5 text-sm" onClick={toggle}>
              确定停用
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
