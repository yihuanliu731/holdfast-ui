import { expect, test, type Locator, type Page } from "@playwright/test"

// Only roles and visible text are used, so that swapping one component for another keeps these passing.

/** The smallest block that shows `text` and also has a button called `button`: a table row, a card, a list item. */
const block = (page: Page, text: string, button: RegExp) =>
  page
    .locator("*")
    .filter({ has: page.getByText(text, { exact: true }) })
    .filter({ has: page.getByRole("button", { name: button }) })
    .last()

/** Picks a value in a native select, a combobox, a menu or a hand-written dropdown. */
async function choose(page: Page, current: string, option: string, within: Page | Locator = page) {
  const native = within.locator("select").filter({ has: page.locator("option", { hasText: current }) })
  if (await native.count()) {
    await native.first().selectOption({ label: option })
    return
  }
  // Text that is already on the page is not the option being offered, so remember it before opening.
  const texts = page.getByText(option, { exact: true })
  await texts.evaluateAll((all) => all.forEach((el) => el.setAttribute("data-before", "")))
  await within.getByRole("combobox").filter({ hasText: current }).or(within.getByRole("button", { name: current })).first().click()
  const choice = page.getByRole("option", { name: option, exact: true }).or(page.getByRole("menuitemradio", { name: option, exact: true })).or(page.getByRole("menuitem", { name: option, exact: true }))
  await choice.or(texts.and(page.locator(":not([data-before])"))).last().click()
}

/** The value a picker currently shows. */
async function shows(page: Page, value: string) {
  const native = page.locator("select").filter({ has: page.locator("option:checked", { hasText: value }) })
  const custom = page.getByRole("combobox").or(page.getByRole("button")).filter({ hasText: value })
  await expect(native.or(custom).first()).toBeVisible()
}

/** Clicks something that asks first, then answers: works with window.confirm and with a dialog. */
async function answer(page: Page, trigger: Locator, yes: boolean, confirmName: RegExp) {
  let asked = false
  const onDialog = async (d: import("@playwright/test").Dialog) => {
    asked = true
    await (yes ? d.accept() : d.dismiss())
  }
  page.on("dialog", onDialog)
  await trigger.click()
  const box = page.getByRole("alertdialog").or(page.getByRole("dialog")).last()
  const fallback = page.getByRole("button", { name: confirmName }).last()
  await expect.poll(async () => asked || (await box.isVisible()) || (await fallback.isVisible())).toBeTruthy()
  if (!asked) {
    const scope = (await box.isVisible()) ? box : page
    const name = yes ? confirmName : /^(取消|再想想|不了|返回)$/
    await scope.getByRole("button", { name }).last().click()
  }
  page.off("dialog", onDialog)
}

async function signIn(page: Page) {
  await page.goto("/")
  await page.getByLabel("邮箱").fill("ops@example.com")
  await page.getByLabel("密码").fill("secret123")
  await page.getByRole("button", { name: "登录" }).click()
  await expect(page.getByRole("heading", { name: "概览" })).toBeVisible()
}

const go = async (page: Page, name: string) => page.getByRole("navigation").getByRole("link", { name, exact: true }).click()

test.beforeEach(async ({ page }) => signIn(page))

test("sign in rejects a short password", async ({ page }) => {
  await page.getByText("退出", { exact: true }).click()
  await page.getByLabel("邮箱").fill("ops@example.com")
  await page.getByLabel("密码").fill("123")
  await page.getByRole("button", { name: "登录" }).click()
  await expect(page.getByText("密码错误")).toBeVisible()
  await expect(page.getByRole("heading", { name: "概览" })).toBeHidden()
})

test("sign in asks for both fields", async ({ page }) => {
  await page.getByText("退出", { exact: true }).click()
  await page.getByRole("button", { name: "登录" }).click()
  await expect(page.getByText("请填写邮箱和密码")).toBeVisible()
})

test("overview shows totals and recent orders", async ({ page }) => {
  await expect(page.getByText("¥12,987")).toBeVisible()
  await expect(page.getByText("SO-1042")).toBeVisible()
})

test("members can be searched and filtered by role", async ({ page }) => {
  await go(page, "成员")
  await expect(page.getByText("李静", { exact: true })).toBeVisible()
  await page.getByPlaceholder("搜索姓名或邮箱").fill("zhangwei")
  await expect(page.getByText("张伟", { exact: true })).toBeVisible()
  await expect(page.getByText("李静", { exact: true })).toBeHidden()
  await page.getByPlaceholder("搜索姓名或邮箱").fill("")
  await choose(page, "全部角色", "财务")
  await expect(page.getByText("张伟", { exact: true })).toBeVisible()
  await expect(page.getByText("王小明", { exact: true })).toBeHidden()
})

test("a member can be invited, with validation first", async ({ page }) => {
  await go(page, "成员")
  await expect(page.getByText("李静", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "邀请成员" }).click()
  await page.getByRole("button", { name: "发送邀请" }).click()
  await expect(page.getByText("请输入姓名")).toBeVisible()
  await page.getByLabel("姓名").fill("赵敏")
  await page.getByLabel("邮箱").fill("lijing@example.com")
  await page.getByRole("button", { name: "发送邀请" }).click()
  await expect(page.getByText("这个邮箱已经在团队里了")).toBeVisible()
  await page.getByLabel("邮箱").fill("zhaomin@example.com")
  await page.getByRole("button", { name: "发送邀请" }).click()
  await expect(page.getByText("zhaomin@example.com")).toBeVisible()
})

test("cancelling a removal keeps the member, confirming removes them", async ({ page }) => {
  await go(page, "成员")
  const remove = () => block(page, "liuyang@example.com", /删除/).getByRole("button", { name: /删除/ })
  await answer(page, remove(), false, /删除|确定|确认/)
  await expect(page.getByText("liuyang@example.com")).toBeVisible()
  await answer(page, remove(), true, /删除|确定|确认/)
  await expect(page.getByText("liuyang@example.com")).toBeHidden()
})

test("a member profile can be edited", async ({ page }) => {
  await go(page, "成员")
  await page.getByRole("link", { name: "李静" }).click()
  await page.getByRole("button", { name: "编辑资料" }).click()
  await page.getByLabel("姓名").fill("李静怡")
  await choose(page, "运营", "财务", page.getByRole("dialog").or(page.locator("body")).last())
  await page.getByRole("button", { name: "保存" }).click()
  await expect(page.getByRole("heading", { name: "李静怡" })).toBeVisible()
  await expect(page.getByText("财务").first()).toBeVisible()
})

test("disabling an account can be cancelled, confirmed and undone", async ({ page }) => {
  await go(page, "成员")
  await page.getByRole("link", { name: "张伟" }).click()
  const disable = page.getByRole("button", { name: "停用账号" })
  await answer(page, disable, false, /停用|确定|确认/)
  await expect(disable).toBeVisible()
  await answer(page, disable, true, /确定停用|停用|确认/)
  await expect(page.getByRole("button", { name: "恢复账号" })).toBeVisible()
  await page.getByRole("button", { name: "恢复账号" }).click()
  await expect(page.getByRole("button", { name: "停用账号" })).toBeVisible()
})

test("an order is validated, priced and created", async ({ page }) => {
  await go(page, "新建订单")
  await page.getByRole("button", { name: "提交订单" }).click()
  await expect(page.getByText("请填写客户名称")).toBeVisible()
  await page.getByLabel("客户名称").fill("远帆物流")
  await choose(page, "标准版", "专业版")
  await page.getByLabel("数量").fill("10")
  await expect(page.getByText("¥26,991")).toBeVisible()
  await page.getByRole("button", { name: "提交订单" }).click()
  await expect(page.getByText(/订单 SO-1044 创建成功/).first()).toBeVisible()
  await go(page, "概览")
  await expect(page.getByText("远帆物流")).toBeVisible()
})

test("settings are saved and kept", async ({ page }) => {
  await go(page, "设置")
  await page.getByLabel("公司名称").fill("")
  await page.getByRole("button", { name: "保存设置" }).click()
  await expect(page.getByText("公司名称不能为空").first()).toBeVisible()
  await page.getByLabel("公司名称").fill("北辰云")
  await choose(page, "人民币", "美元")
  await page.getByText("新订单邮件通知").click()
  await page.getByRole("button", { name: "保存设置" }).click()
  await expect(page.getByText("设置已保存").first()).toBeVisible()
  await go(page, "概览")
  await go(page, "设置")
  await expect(page.getByLabel("公司名称")).toHaveValue("北辰云")
  await expect(page.getByRole("checkbox", { name: "新订单邮件通知" }).or(page.getByRole("switch", { name: "新订单邮件通知" }))).not.toBeChecked()
  await shows(page, "美元")
})
