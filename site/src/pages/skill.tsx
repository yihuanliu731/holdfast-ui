import { CLI, skillsAdd } from "../config"
import { useT } from "../lib/i18n"
import { Command } from "../parts/code"
import { card, PageHeader, Rich, Section } from "../parts/rich"

export default function Skill() {
  const t = useT()
  const list = "flex list-disc flex-col gap-1.5 pl-5 text-sm"
  const layers = [
    [t("A short standing rule", "一小段常驻规则"), t("Read the Skill before writing interface code, and run the check afterwards.", "写界面前先读 Skill，写完跑检查。"), t("Every conversation", "每次对话")],
    ["Skill", t("The standard, what to use for what, when not to use it, page layouts, wording.", "设计标准、什么需求用什么、什么时候别用、页面版式、文案写法。"), t("While writing interface code", "写界面时")],
    ["audit", t("Counts the places that break the standard and says what to write instead.", "数出不合标准的地方，说明该换成什么。"), t("After writing. Put it in CI to block merges.", "写完以后；接进 CI 才会拦合并。")],
  ]
  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <PageHeader title="Skill">
        {t("Put it in your project and commit it. After that, the AI writing your interface follows the standard and reaches for these components without being told each time.", "下载到项目里，和代码一起提交。以后让 AI 写界面，它照这套标准做、用这些组件，不用每次交代。")}
      </PageHeader>
      <p className={`${card} text-sm`}>{t("A Skill is a set of instructions. An AI may not follow it every time, which is why there is also a check that reads the code.", "Skill 是一份说明，AI 不一定每次都听，所以另外配了一个读代码的检查命令。")}</p>
      <Section id="setup" title={t("Put it in your project", "放进项目")}>
        <p className="text-sm">{t("It prints what it will add and change, and waits for a yes.", "先打印要新增和改动的清单，确认后才动手。")}</p>
        <Command label={t("Set up with init", "用 init 放进项目")}>{`${CLI} init`}</Command>
        <p className="text-sm">{t("The Skill alone, without the local command:", "只要 Skill、不装本地命令：")}</p>
        <Command label={t("Add only the Skill", "只装 Skill")}>{skillsAdd}</Command>
        <p className="text-sm text-muted-foreground"><Rich>{t("`uninit` takes out what `init` put in. Component source you installed stays, it is yours.", "`uninit` 把 `init` 放进去的东西拆掉。装过的组件源码是你的，默认留下。")}</Rich></p>
      </Section>
      <Section id="layers" title={t("Three layers", "分三层")}>
        <dl className="divide-y rounded-xl border bg-card">
          {layers.map(([name, does, when]) => (
            <div key={name} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-sm font-medium">{name}</dt>
              <dd className="flex flex-col gap-1 text-sm"><span>{does}</span><span className="text-muted-foreground">{when}</span></dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section id="existing" title={t("Bringing an existing site over", "改造已有网站")}>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm">
          <li>{t("Find out what the project is built with. Nothing gets migrated on its own.", "先认清项目用的什么技术，不擅自迁移。")}</li>
          <li>{t("Run the check and take a screenshot of every page, as the starting point.", "跑一次检查，每页截图，记下起点。")}</li>
          <li>{t("Write a plan and wait for you to agree.", "写改造计划，你同意了才动手。")}</li>
          <li>{t("Change one page at a time, each in its own commit, running the existing tests after each.", "一页一页改，每页单独提交，改完跑已有测试。")}</li>
          <li>{t("Report the before and after, with what is left and why.", "给出前后对照，剩下的写明原因。")}</li>
        </ol>
        <p className="text-sm">{t("It does not change business logic, endpoints, routes or your wording, and it does not delete tests.", "不改业务逻辑、接口、路由，不改你的文字内容，不删测试。")}</p>
      </Section>
      <Section id="trials" title={t("Trials", "实测")}>
        <ul className={list}>
          <li>{t("The same request with and without the Skill, side by side.", "同一句话，装了和没装写出来的页面对比。")}</li>
          <li>{t("Existing sites before and after, with screenshots and counts.", "老网站改造前后的截图和数字。")}</li>
        </ul>
        <p className={`${card} text-sm`}>{t("These have not been run yet. The results go here, whatever they are.", "这些还没跑。跑完照实放在这里。")}</p>
      </Section>
    </div>
  )
}
