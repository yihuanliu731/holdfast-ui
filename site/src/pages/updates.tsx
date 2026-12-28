import replay from "../../../tests/replay/result.json"
import { CLI } from "../config"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { href, useT } from "../lib/i18n"
import { Code } from "../parts/code"
import { Docs, line, rows, Steps } from "../parts/docs"
import { More, Rich, Section } from "../parts/rich"
import { Cover } from "../parts/cover"

export default function Updates() {
  const t = useT()
  const locale = useLocale()
  const list = "flex list-disc flex-col gap-1.5 pl-5 text-sm"
  // A comment sits above its command, so nothing has to wrap in the middle.
  const commands = [
    [t("install, keeping the original", "安装，同时留下原版"), "add @holdfast-ui/async-button"],
    [t("already installed: recover the originals", "以前装过的：补上原版"), "track button dialog"],
    [t("what you edited, what has news upstream", "哪些改过，哪些上游有新版"), "status"],
    [t("see the merge before it is written", "先看合出来什么样，不写入"), "update --dry-run"],
    [t("merge and write", "合并并写回"), "update"],
    [t("settle a conflict, or --theirs, --edited", "处理冲突，也可以用 --theirs、--edited"), "resolve button --mine"],
    [t("a newer holdfast-ui is out: this moves the command, the Skill and the rules up", "holdfast-ui 出了新版：命令、Skill 和规则一起升上去"), "init"],
  ].map(([note, command]) => `# ${note}\n${CLI} ${command}`).join("\n\n")
  const others = [
    ["regpick", t("Works with any registry. Merges line by line.", "任何源都能用。按行合并。")],
    ["wingo-ui", t("Updates the components it installed itself.", "只管自家装的组件。")],
    ["shadcn-sync", t("Covers single files from the official registry, with a plain git merge.", "只管官方源的单文件组件，用普通的 git 合并。")],
    ["holdfast-ui", t("Any registry in shadcn format, any style. Merges class by class inside a line.", "任何 shadcn 格式的源、任何样式。同一行里按类名合并。")],
  ]
  const { from, to } = replay.sets["base-nova"]
  const measured = replay.rows.filter((r) => r.set === "base-nova" && r.writer === "as installed")
  const edits: Record<string, string> = {
    radius: t("Corners", "圆角"),
    "radius, height and shadow": t("Corners, heights and shadows", "圆角、高度、阴影"),
    "one new prop": t("One new prop", "加一个参数"),
    "all of these": t("All of these", "以上全部"),
  }
  return (
    <Docs cover={<Cover title={t("How updates work", "怎么吃到更新")} actions={<More href={`${href(locale)}#try-merge`}>{t("See one merged on the home page", "首页有一个合好的实例")}</More>}>
        {t("The components are files in your project, so you edit them. Then upstream changes, and you want both.", "组件是你项目里的文件，你会改它。后来上游也改了，你两边都想要。")}
      </Cover>} contents={[["commands", t("Commands", "命令")], ["how", t("Three versions, one result", "三个版本，合成一个")], ["measured", t("How often it works by itself", "多少能自动合好")], ["stops", t("When it stops and asks", "什么时候停下来问你")], ["limits", t("Limits", "限制")], ["others", t("Other tools for this", "同类工具")]]}>
      <Section id="commands" title={t("Commands", "命令")}>
        <Code code={commands} label={t("Update commands", "更新命令")} wrap>{commands}</Code>
      </Section>
      <Section id="how" title={t("Three versions, one result", "三个版本，合成一个")}>
        <Steps>{[t("The original you installed is kept in your project.", "装的时候把原版存在你的项目里。"), t("The new upstream version is rendered in memory with your settings. Nothing is installed to do it.", "上游新版按你的配置在内存里生成，不装任何东西。"), t("All three are put into the same format, so a formatter run does not turn every line into a conflict.", "三份先统一格式，不然跑过格式化的项目每行都冲突。"), t("Imports merge as a set. Class names merge one by one.", "import 按集合合，类名一个个合。"), <Rich key="check">{t("The result is checked: it must parse, no name may be doubled and no import missing, and every class name you changed must still be on the element you changed.", "合完复查：语法要对，名字不能重复，导入不能缺，你改过的每个类名都要还在原来那个元素上。")}</Rich>]}</Steps>
      </Section>
      <Section id="measured" title={t("How often it works by itself", "多少能自动合好")} intro={<Rich>{t(`Every shadcn/ui component that changed between ${from} and ${to}, in the Base UI style, exactly as \`shadcn add\` delivers it. A script edits it, then it is updated. Each row counts the components that have that thing to edit.`, `取 ${from} 到 ${to} 之间变过的全部 shadcn/ui 组件（Base UI 样式，就是官方命令装下来的那份），用脚本改一遍，再更新。每一行只算有这样东西可改的组件。`)}</Rich>}>
        <div tabIndex={0} role="group" aria-label={t("Results", "结果表")} className={`${rows} overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50`}>
          <table className="w-full text-sm">
            <thead className="border-b text-left text-muted-foreground"><tr>{[t("What was edited", "改了什么"), "git merge-file", "regpick 0.93", "holdfast-ui"].map((h, i) => <th key={h} scope="col" className={`px-5 py-3 font-medium ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
            <tbody className="divide-y">
              {measured.map((r) => (
                <tr key={r.edit}>
                  <th scope="row" className="px-5 py-3 text-left font-normal">{edits[r.edit]}</th>
                  {[r.git, r.regpick, r["holdfast-ui"]].map((n, i) => <td key={i} className={`px-5 py-3 text-right whitespace-nowrap tabular-nums ${i === 2 ? "font-medium" : ""}`}>{n} / {r.files}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground"><Rich>{t("The edits come from a script, real ones are messier. Projects with their own formatting, Windows line endings, or the older Radix style give much the same numbers. git and regpick were given the same formatted files. Run it yourself: `node tests/replay/run.mjs`.", "改动是脚本做的，真人的改动更乱。项目有自己的排版、用 Windows 换行、或是老的 Radix 样式，数字都差不多。git 和 regpick 拿到的是同样排好格式的文件。想自己跑：`node tests/replay/run.mjs`。")}</Rich></p>
      </Section>
      <Section id="stops" title={t("When it stops and asks", "什么时候停下来问你")}>
        <ul className={list}>
          <li><Rich>{t("Both sides changed one thing to different values, such as `rounded-xl` and `rounded-2xl`.", "两边把同一件事改成了不同的值，比如 `rounded-xl` 和 `rounded-2xl`。")}</Rich></li>
          <li>{t("One side removed a block the other side changed.", "一边删掉的那段，另一边改过。")}</li>
          <li>{t("The place you edited is gone upstream, or can no longer be told apart.", "你改过的地方上游没了，或者认不清是哪一个。")}</li>
          <li>{t("The original had to be guessed. The result is shown to you and never written by itself.", "原版是猜出来的：只给你看结果，不会自动写回。")}</li>
          <li>{t("There are uncommitted changes.", "有还没提交的改动。")}</li>
        </ul>
      </Section>
      <Section id="limits" title={t("Limits", "限制")}>
        <ul className={list}>
          <li>{t("Merged is not the same as good looking. Look at a screenshot.", "合上了不等于好看，要看一眼截图。")}</li>
          <li>{t("Parts that are new upstream arrive in the upstream style.", "上游新增的部分是上游的样式。")}</li>
          <li>{t("A copy left alone for long and edited heavily will still have choices for you to make.", "放了很久、改得很多的副本，仍会有一部分要你来选。")}</li>
          <li><Rich>{t("`--force` and `--theirs` discard edits. There is a backup.", "`--force` 和 `--theirs` 会丢掉改动，有备份。")}</Rich></li>
        </ul>
      </Section>
      <Section id="others" title={t("Other tools for this", "同类工具")}>
        <dl className={rows}>
          {others.map(([name, does]) => (
            <div key={name} className={`${line} sm:grid-cols-[8rem_minmax(0,1fr)]`}>
              <dt className="font-mono text-sm font-medium">{name}</dt>
              <dd className="text-sm">{does}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </Docs>
  )
}
