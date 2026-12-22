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

const go = async (page: Page, name: string) => page.getByRole("navigation").getByRole("link", { name, exact: true }).click()
const openProject = async (page: Page, name: string) => {
  await page.getByRole("link", { name }).click()
  await expect(page.getByRole("heading", { name })).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByText("官网改版")).toBeVisible()
})

test("projects can be searched and archived ones shown", async ({ page }) => {
  await expect(page.getByText("数据看板")).toBeHidden()
  await page.getByText("显示已归档").click()
  await expect(page.getByText("数据看板")).toBeVisible()
  await page.getByPlaceholder("搜索项目").fill("小程序")
  await expect(page.getByText("小程序二期")).toBeVisible()
  await expect(page.getByText("官网改版")).toBeHidden()
})

test("a project can be created, and creating can be cancelled", async ({ page }) => {
  await page.getByRole("button", { name: "新建项目" }).click()
  await page.getByRole("button", { name: "取消" }).click()
  await expect(page.getByLabel("项目名称")).toBeHidden()
  await page.getByRole("button", { name: "新建项目" }).click()
  await page.getByLabel("项目名称").fill("年会筹备")
  await page.getByLabel("负责人").fill("何亮")
  await page.getByRole("button", { name: "创建", exact: true }).click()
  await expect(page.getByRole("link", { name: "年会筹备" })).toBeVisible()
})

test("cancelling a deletion keeps the project, confirming removes it", async ({ page }) => {
  const remove = () => block(page, "小程序二期", /删除/).getByRole("button", { name: /删除/ })
  await answer(page, remove(), false, /删除|确定|确认/)
  await expect(page.getByText("小程序二期")).toBeVisible()
  await answer(page, remove(), true, /删除|确定|确认/)
  await expect(page.getByRole("link", { name: "小程序二期" })).toBeHidden()
})

test("the project description is saved", async ({ page }) => {
  await openProject(page, "官网改版")
  await page.getByLabel("项目说明").fill("春节后上线")
  await page.getByRole("button", { name: "保存修改" }).click()
  await expect(page.getByText("修改已保存").first()).toBeVisible()
})

test("a project can be archived and brought back", async ({ page }) => {
  await openProject(page, "官网改版")
  await page.getByRole("button", { name: "归档项目" }).click()
  await expect(page.getByText("已归档", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "重新启用" }).click()
  await expect(page.getByText("进行中", { exact: true })).toBeVisible()
})

test("tasks can be added, ticked and removed", async ({ page }) => {
  await openProject(page, "官网改版")
  await page.getByRole("tab", { name: "任务" }).click()
  await page.getByPlaceholder("新任务标题").fill("检查移动端")
  await page.getByRole("button", { name: "添加" }).click()
  await expect(page.getByText("检查移动端")).toBeVisible()
  const box = page.getByRole("checkbox", { name: "设计价格页" })
  await box.click()
  await expect(box).toBeChecked()
  await block(page, "检查移动端", /移除/).getByRole("button", { name: /移除/ }).click()
  const confirm = page.getByRole("alertdialog").getByRole("button", { name: /移除|确定|确认/ })
  if (await confirm.isVisible({ timeout: 500 })) await confirm.click()
  await expect(page.getByText("检查移动端", { exact: true })).toBeHidden()
})

test("switching plans can be cancelled or confirmed", async ({ page }) => {
  await go(page, "账单")
  const change = page.getByRole("button", { name: "切换到企业版" })
  await change.click()
  await page.getByRole("button", { name: "取消" }).click()
  await expect(change).toBeVisible()
  await change.click()
  await page.getByRole("button", { name: /确认切换|确认|确定/ }).click()
  await expect(change).toBeHidden()
  await expect(page.getByRole("button", { name: "切换到团队版" })).toBeVisible()
})

test("an unpaid invoice can be paid", async ({ page }) => {
  await go(page, "账单")
  const pay = page.getByRole("button", { name: "立即支付" })
  await pay.click()
  const confirm = page.getByRole("alertdialog").or(page.getByRole("dialog")).getByRole("button", { name: /支付|确定|确认/ })
  await expect.poll(async () => (await confirm.isVisible()) || (await page.getByText("未支付").count()) === 0).toBeTruthy()
  if (await confirm.isVisible()) await confirm.click()
  await expect(page.getByText("未支付")).toHaveCount(0)
  await expect(pay).toHaveCount(0)
})

test("the profile is validated and saved", async ({ page }) => {
  await go(page, "个人资料")
  await page.getByLabel("手机号").fill("123")
  await page.getByRole("button", { name: "保存资料" }).click()
  await expect(page.getByText("手机号格式不正确").first()).toBeVisible()
  await page.getByLabel("手机号").fill("13900000001")
  await page.getByLabel("职位").fill("产品总监")
  await choose(page, "简体中文", "English")
  await page.getByRole("button", { name: "保存资料" }).click()
  await expect(page.getByText("资料已更新").first()).toBeVisible()
  await go(page, "项目")
  await go(page, "个人资料")
  await expect(page.getByLabel("职位")).toHaveValue("产品总监")
  await shows(page, "English")
})
