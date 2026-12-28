# Holdfast UI

<a href="https://yihuanliu731.github.io/holdfast-ui/zh/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/images/home-dark.webp"><img src=".github/images/home-light.webp" alt="首页：紫色的抓抓一手抱着写着「你改的」的按钮，一手接过「新版」箱子"></picture></a>

把一件事办完的 React 组件，一套 AI 能照着做的设计标准，和不会冲掉你改动的更新。

holdfast 是海藻抓住礁石的那个部位：水一直在流，它抓得住。抄进项目里的组件也是这个处境，上游一直在往前走，你改过的地方要留得住。

**[网站](https://yihuanliu731.github.io/holdfast-ui/zh/)** · [English](README.md) · [设计标准](DESIGN.md) · [更新记录](CHANGELOG.md)

## 里面有什么

**55 个组件**。有的管手感：拖到哪、刻度就在哪抬起来的滑杆，甩一下会滑行再落进格子的滚轮，列可以抓着拖的表格。有的管把事办完：会等结果的按钮、会写明失去什么的确认框、能加载能失败能为空的列表。有的给 Agent 界面用：画在同一条时间尺上的工具调用，跑完自己收好的终端输出，撤之前先让你看见会连累谁的改动记录。不带动画库、图表库、日期库、拖拽库。它们建在 [shadcn/ui](https://ui.shadcn.com) 和 [Base UI](https://base-ui.com) 上面，按钮、弹窗、菜单仍然用 shadcn/ui 自己的。另有六种页面版式把它们拼起来，从仪表盘到 Agent 工作台。

**一套设计标准**：62 条编了号的规则，加一张「什么需求用什么」的对照表。能数出来的规则，由一条命令来数。

**一个 Skill**，把这两样教给 Claude Code 等能读 Skill 的工具。放进项目、提交，以后用平常话提需求就行。

**一条更新命令**，管任何 shadcn 格式、抄进来又改过的组件，不限我们自己的，Base UI 和 Radix 都行。

## 用组件

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（`base-*`）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://yihuanliu731.github.io/holdfast-ui/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/confirm
```

组件自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`）就全部变成中文；只想改某一句，用组件的 `labels`。

这个地址给的总是通过了全部测试的最新组件。没有终端的时候（比如在 CI 里），要写的文件已经有了、内容又不同，shadcn 的命令会停住；`init` 之后用 `npx --no-install holdfast-ui add @holdfast-ui/confirm`，你已有的文件不动，其余照装。

## 把标准交给你的 AI

```sh
npx github:yihuanliu731/holdfast-ui#v0.3.1 init
```

它先列出要改什么，问过你才动手：一个锁定到某次提交的开发依赖、`.agents/skills` 里的 Skill、让 Claude Code 找得到它的链接、`AGENTS.md` 里一小段规则（有 `CLAUDE.md` 的话也写）。加 `--theme` 会把整站换成我们的配色，加 `--ci` 会检查每个合并请求。`uninit` 可以全部拆掉。

Skill 是建议，模型不是每次都听，所以有一条检查命令：

```sh
npx --no-install holdfast-ui audit
```

它数出哪里不合标准、该换成什么，也告诉你哪些它没法看。页面好不好，它看不出来。

## 更新抄来的组件

```sh
npx --no-install holdfast-ui track button dialog   # 给已有的组件找回原版
npx --no-install holdfast-ui update                # 拿到新东西，留住你的改动
```

holdfast-ui 自己出了新版时，`update` 会告诉你。把上面那行 `init` 换成新版本号再跑一次：命令、Skill 和规则一起升上去，你在里面改过的留着。

效果怎么样？我们取了 shadcn/ui 的 Base UI 样式，从最早发布的那份（2025 年 12 月起，就是 `shadcn add` 装下来的样子）更新到现在（2026 年 12 月 22 日），中间变过的有 57 个。其中 32 个带圆角、高度或阴影，用脚本把这些改掉，再更新：

| | 自动合好 |
|---|---|
| `git merge-file` | 32 个里 1 个 |
| [regpick](https://akariworks.dev/regpick/) 0.93 | 32 个里 1 个 |
| holdfast-ui | 32 个里 29 个 |

如果只是加一个参数、不碰类名，三家差不多。差别只在一个想法：组件的样子都写在一长行类名里，按行比较的合并一碰就冲突。这里按一个个类名来合，两边把同一件事改成不同的值才停下来问你。改动是脚本做的，真人的改动更乱；放了几年没动过的副本，也要你多费些心。想自己跑：`node tests/replay/run.mjs`。

拿不准的时候，它什么都不写，只给你看。`shadcn-sync` 和 `wingo-ui` 解决了同一个问题的一部分，也值得看看。

## 测过什么，没测什么

每个组件都在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe（明暗两套，加四种难搞的强调色）、减少动画、320 像素宽、放大到 200%。44 像素的触屏目标只在 Chromium 里测。

Skill 用一个模型试过：18 个新项目，3 个照老项目样子做的网站。[全部结果](tests/trials)都在，包括它没带来差别的地方。

没测：用真的读屏软件听、真手机、真手机上的屏幕键盘。

## 参与

见 [CONTRIBUTING.md](CONTRIBUTING.md)。MIT 许可，用到的别人的东西列在 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES)。和 shadcn/ui、Base UI 没有隶属关系。
