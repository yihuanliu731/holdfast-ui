// The rule table. Ids are public: people write them in ignore comments and baselines,
// so a rule may be retired but its number is never reused. `standard` is the
// section of design/rules.json it checks; an ignore comment may use either id.
// `everywhere` rules apply to every file. The others apply to app code, and in
// shadcn/ui parts and registered components only to what differs from the original.
// `ownLines` rules are not held against lines that came unchanged from upstream.
const rule = (id, standard, level, en, zh, fixEn, fixZh, use, more = {}) => ({ id, standard, level, title: { en, zh }, fix: { en: fixEn, zh: fixZh }, use, everywhere: false, ownLines: false, ...more })

export const rules = [
  rule("H1", "C1", "error", "Hard-coded colour", "写死的颜色",
    "Use a theme variable such as bg-primary, text-muted-foreground or var(--border).", "改用主题变量，比如 bg-primary、text-muted-foreground、var(--border)。",
    "theme variables", { everywhere: true }),
  rule("H2", "C1", "error", "Palette class used directly", "直接用了色板类",
    "Use a semantic colour: primary, muted, destructive, success, warning, info, card, border.", "改用语义色：primary、muted、destructive、success、warning、info、card、border。",
    "theme variables", { everywhere: true }),
  rule("H3", "A1", "error", "Hand-written form control", "手写的控件",
    "Use the shadcn/ui part: Button, Input, Select or Textarea (shadcn add button input select textarea).", "改用 shadcn/ui 的 Button、Input、Select、Textarea（shadcn add button input select textarea）。",
    "Button / Input / Select / Textarea"),
  rule("H4", "A2", "error", "Hand-written dialog or overlay", "手写的弹窗或遮罩",
    "Use Dialog, AlertDialog or Sheet, or holdfast-ui adaptive-dialog and confirm. They trap focus and close on Escape.", "改用 Dialog、AlertDialog、Sheet，或 holdfast-ui 的 adaptive-dialog、confirm。焦点圈定和 Esc 它们自带。",
    "Dialog / AlertDialog / adaptive-dialog"),
  rule("H5", "A3", "error", "Browser confirm, alert or prompt", "浏览器自带的 confirm、alert、prompt",
    "Use holdfast-ui confirm for questions, a toast for notices and a Dialog with a form for input.", "提问用 holdfast-ui 的 confirm，通知用 toast，要输入就用带表单的 Dialog。",
    "@holdfast-ui/confirm", { everywhere: true }),
  rule("H6", "T1", "warning", "Font size off the scale", "字号不在档位里",
    "Use one of the text sizes on the scale.", "改用档位里的字号。", "scale.text"),
  rule("H7", "S1", "warning", "Spacing off the scale", "间距不在档位里",
    "Use one of the spacing steps on the scale.", "改用档位里的间距。", "scale.spacing"),
  rule("H8", "P1", "warning", "Corner radius off the scale", "圆角不在档位里",
    "Controls use rounded-lg, cards and dialogs rounded-xl, full is for tags and avatars.", "控件用 rounded-lg，卡片和弹窗用 rounded-xl，全圆只给标记和头像。", "scale.radius"),
  rule("H9", "P2", "warning", "Shadow off the scale", "阴影不在档位里",
    "Only floating things have a shadow; cards use a border.", "只有浮起来的东西有阴影，卡片用边框。", "scale.shadow"),
  rule("H10", "A4", "error", "Clickable element that is not a control", "可点的 div 或 span",
    "Use Button, or a link if it navigates. A div cannot be reached with the keyboard.", "改用 Button，跳转就用链接。div 用键盘够不着。",
    "Button / a"),
  rule("H11", "A4", "error", "Icon button without a name", "图标按钮没有名字",
    "Add aria-label, or a <span className=\"sr-only\"> with the words.", "加 aria-label，或放一个 <span className=\"sr-only\"> 写上文字。",
    "aria-label"),
  rule("H12", "A5", "error", "Focus outline removed with nothing in its place", "去掉了焦点框又没有替代",
    "Add focus-visible:ring-3 focus-visible:ring-ring/50, or keep the outline.", "加上 focus-visible:ring-3 focus-visible:ring-ring/50，或者别去掉焦点框。",
    "focus-visible:ring-*", { everywhere: true, ownLines: true }),
  rule("H13", "M2", "warning", "transition-all", "用了 transition-all",
    "Name what moves: transition-colors, transition-transform or transition-opacity.", "写清楚过渡什么：transition-colors、transition-transform、transition-opacity。",
    "transition-colors / transition-transform", { everywhere: true, ownLines: true }),
  rule("H14", "M1", "warning", "Animation longer than 500 ms", "动效超过 500ms",
    "Keep it at 500 ms or less: press 100–160, popups 150–250, dialogs 200–500.", "控制在 500ms 以内：按压 100–160，下拉 150–250，弹窗 200–500。",
    "lib/motion"),
]

export const ruleById = Object.fromEntries(rules.map((r) => [r.id, r]))
