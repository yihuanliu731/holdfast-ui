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
/** Edit and delete may sit behind a menu button or be shown directly in the row. */
async function rowAction(page: Page, title: string, name: string) {
  const row = block(page, title, /更多|操作|编辑|删除/)
  const direct = row.getByRole("button", { name }).or(row.getByRole("link", { name }))
  if (await direct.count()) return direct.first()
  await row.getByRole("button", { name: /更多|操作/ }).click()
  return page.getByRole("menuitem", { name })
}

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await expect(page.getByText("冬季上新清单")).toBeVisible()
})

test("posts can be searched and filtered by status", async ({ page }) => {
  await page.getByPlaceholder("按标题搜索").fill("保温杯")
  await expect(page.getByText("如何挑选保温杯")).toBeVisible()
  await expect(page.getByText("冬季上新清单")).toBeHidden()
  await page.getByPlaceholder("按标题搜索").fill("")
  await page.getByRole("button", { name: "草稿" }).or(page.getByRole("tab", { name: "草稿" })).or(page.getByRole("radio", { name: "草稿" })).click()
  await expect(page.getByText("仓库搬迁公告")).toBeVisible()
  await expect(page.getByText("冬季上新清单")).toBeHidden()
  await page.getByPlaceholder("按标题搜索").fill("不存在")
  await expect(page.getByText("没有符合条件的文章")).toBeVisible()
})

test("a new post is validated and published", async ({ page }) => {
  await page.getByRole("button", { name: "写文章" }).click()
  await page.getByRole("button", { name: "发布", exact: true }).click()
  await expect(page.getByText("标题不能为空").first()).toBeVisible()
  await page.getByLabel("标题").fill("元旦放假安排")
  await page.getByRole("button", { name: "发布", exact: true }).click()
  await expect(page.getByText("发布前请先写正文").first()).toBeVisible()
  await page.getByLabel("正文").fill("一月一日到三日放假。")
  await choose(page, "产品动态", "公司公告")
  await page.getByRole("button", { name: "发布", exact: true }).click()
  await expect(block(page, "元旦放假安排", /更多|操作|编辑|删除/)).toContainText("公司公告")
})

test("a post can be edited, previewed and saved as a draft", async ({ page }) => {
  await (await rowAction(page, "冬季上新清单", "编辑")).click()
  await expect(page.getByLabel("标题")).toHaveValue("冬季上新清单")
  await page.getByLabel("标题").fill("冬季上新清单（修订）")
  await page.getByRole("button", { name: "预览" }).click()
  await expect(page.getByRole("dialog")).toContainText("修订")
  await page.getByRole("button", { name: "返回编辑" }).click()
  await page.getByRole("button", { name: "存为草稿" }).click()
  await expect(block(page, "冬季上新清单（修订）", /更多|操作|编辑|删除/)).toContainText("草稿")
})

test("abandoning changes keeps the post as it was", async ({ page }) => {
  await (await rowAction(page, "冬季上新清单", "编辑")).click()
  await page.getByLabel("标题").fill("改坏了")
  await page.getByRole("button", { name: "放弃修改" }).click()
  const confirm = page.getByRole("alertdialog").getByRole("button", { name: /放弃|确定|确认/ })
  if (await confirm.isVisible({ timeout: 500 })) await confirm.click()
  await expect(page.getByText("冬季上新清单", { exact: true })).toBeVisible()
  await expect(page.getByText("改坏了")).toHaveCount(0)
})

test("cancelling a deletion keeps the post, confirming removes it", async ({ page }) => {
  await answer(page, await rowAction(page, "仓库搬迁公告", "删除"), false, /删除|确定|确认/)
  await expect(page.getByText("仓库搬迁公告", { exact: true })).toBeVisible()
  await answer(page, await rowAction(page, "仓库搬迁公告", "删除"), true, /删除|确定|确认/)
  await expect(page.getByText("仓库搬迁公告", { exact: true })).toBeHidden()
})

test("comments can be approved one by one or together", async ({ page }) => {
  await go(page, "评论审核")
  await block(page, "什么时候补货？", /通过/).getByRole("button", { name: "通过", exact: true }).click()
  await expect(page.getByText("什么时候补货？")).toBeHidden()
  await page.getByRole("checkbox", { name: "选择 小鱼 的评论" }).click()
  await page.getByRole("checkbox", { name: "选择 promo88 的评论" }).click()
  await expect(page.getByText("已选 2 条")).toBeVisible()
  await page.getByRole("button", { name: "批量通过" }).click()
  await expect(page.getByText("这里没有评论")).toBeVisible()
  await choose(page, "待审核", "已通过")
  await expect(page.getByText("点击链接领红包")).toBeVisible()
})

test("a comment can be marked as spam, then deleted after confirming", async ({ page }) => {
  await go(page, "评论审核")
  await block(page, "点击链接领红包", /标为垃圾/).getByRole("button", { name: "标为垃圾" }).click()
  await expect(page.getByText("点击链接领红包")).toBeHidden()
  await choose(page, "待审核", "垃圾")
  const remove = () => block(page, "点击链接领红包", /删除/).getByRole("button", { name: /删除/ })
  await answer(page, remove(), false, /删除|确定|确认/)
  await expect(page.getByText("点击链接领红包")).toBeVisible()
  await answer(page, remove(), true, /删除|确定|确认/)
  await expect(page.getByText("这里没有评论")).toBeVisible()
})
