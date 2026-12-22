import { read, write } from "./client"
import { db } from "./data"
import type { Member } from "./types"

const today = () => new Date().toISOString().slice(0, 10)
const find = (id: string) => {
  const member = db.members.find((m) => m.id === id)
  if (!member) throw new Error("成员不存在")
  return member
}

export const listMembers = () => read("listMembers", () => db.members)
export const getMember = (id: string) => read("getMember", () => find(id))

export const inviteMember = (input: Pick<Member, "name" | "email" | "role" | "department">) =>
  write("inviteMember", () => {
    if (db.members.some((m) => m.email === input.email)) throw new Error("这个邮箱已经在团队里了")
    const member: Member = { ...input, id: `m${Date.now()}`, phone: "", status: "在职", joinedAt: today() }
    db.members.push(member)
    return member
  })

export const updateMember = (id: string, patch: Partial<Omit<Member, "id">>) => write("updateMember", () => Object.assign(find(id), patch))

export const removeMember = (id: string) =>
  write("removeMember", () => {
    db.members = db.members.filter((m) => m.id !== id)
  })

export const uploadAvatar = (id: string, file: File) =>
  write(
    "uploadAvatar",
    () => {
      if (!file.type.startsWith("image/")) throw new Error("只能上传图片")
      return Object.assign(find(id), { avatarUrl: URL.createObjectURL(file) })
    },
    3,
  )

/** Pulls the staff list from the company directory. Slow. */
export const syncMembers = () =>
  write(
    "syncMembers",
    () => {
      const incoming: Member = { id: "m7", name: "孙楠", email: "sunnan@example.com", phone: "", department: "销售部", role: "销售", status: "在职", joinedAt: today() }
      const added = db.members.some((m) => m.id === incoming.id) ? 0 : 1
      if (added) db.members.push(incoming)
      return { added, updated: 2 }
    },
    8,
  )
