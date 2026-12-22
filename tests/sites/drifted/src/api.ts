export type Project = { id: string; name: string; owner: string; status: "进行中" | "已归档"; budget: number; description: string }
export type Task = { id: string; projectId: string; title: string; done: boolean }
export type Invoice = { id: string; month: string; amount: number; status: "未支付" | "已支付" }
export type Profile = { name: string; title: string; phone: string; bio: string; language: string }

const db = {
  projects: [
    { id: "p1", name: "官网改版", owner: "周婷", status: "进行中", budget: 80000, description: "重做首页和价格页，年前上线。" },
    { id: "p2", name: "小程序二期", owner: "何亮", status: "进行中", budget: 150000, description: "会员体系和积分商城。" },
    { id: "p3", name: "数据看板", owner: "周婷", status: "已归档", budget: 30000, description: "给销售团队的周报看板。" },
  ] as Project[],
  tasks: [
    { id: "t1", projectId: "p1", title: "确认首页文案", done: true },
    { id: "t2", projectId: "p1", title: "设计价格页", done: false },
    { id: "t3", projectId: "p2", title: "积分规则评审", done: false },
  ] as Task[],
  invoices: [
    { id: "INV-2026-10", month: "2026年10月", amount: 1280, status: "已支付" },
    { id: "INV-2026-11", month: "2026年11月", amount: 1460, status: "已支付" },
    { id: "INV-2026-12", month: "2026年12月", amount: 1520, status: "未支付" },
  ] as Invoice[],
  plan: "团队版",
  profile: { name: "周婷", title: "项目经理", phone: "13800000000", bio: "", language: "简体中文" } as Profile,
}

const failing = new Set((new URLSearchParams(location.search).get("fail") ?? "").split(","))

async function request<T>(name: string, run: () => T): Promise<T> {
  await new Promise((r) => setTimeout(r, 300))
  if (failing.has(name)) throw new Error("服务暂时不可用")
  return structuredClone(run())
}

export const getProjects = () => request("list", () => db.projects)
export const getProject = (id: string) => request("detail", () => db.projects.find((p) => p.id === id))
export const createProject = (name: string, owner: string) =>
  request("create", () => {
    const project: Project = { id: `p${db.projects.length + 1}`, name, owner, status: "进行中", budget: 0, description: "" }
    db.projects.push(project)
    return project
  })
export const updateProject = (id: string, patch: Partial<Project>) => request("save", () => Object.assign(db.projects.find((p) => p.id === id)!, patch))
export const deleteProject = (id: string) =>
  request("delete", () => {
    db.projects = db.projects.filter((p) => p.id !== id)
  })
export const getTasks = (projectId: string) => request("tasks", () => db.tasks.filter((t) => t.projectId === projectId))
export const addTask = (projectId: string, title: string) =>
  request("create", () => {
    db.tasks.push({ id: `t${Date.now()}`, projectId, title, done: false })
  })
export const toggleTask = (id: string) =>
  request("save", () => {
    const task = db.tasks.find((t) => t.id === id)!
    task.done = !task.done
  })
export const removeTask = (id: string) =>
  request("delete", () => {
    db.tasks = db.tasks.filter((t) => t.id !== id)
  })
export const getBilling = () => request("billing", () => ({ plan: db.plan, invoices: db.invoices }))
export const changePlan = (plan: string) =>
  request("save", () => {
    db.plan = plan
  })
export const payInvoice = (id: string) =>
  request("pay", () => {
    db.invoices.find((i) => i.id === id)!.status = "已支付"
  })
export const getProfile = () => request("profile", () => db.profile)
export const saveProfile = (profile: Profile) =>
  request("save", () => {
    db.profile = profile
  })
