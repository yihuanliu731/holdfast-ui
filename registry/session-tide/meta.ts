import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "session-tide",
  title: { en: "Session tide", zh: "到时提醒" },
  summary: {
    en: "A card that comes up shortly before something runs out. Water rises over the time left, and goes out again when it is renewed.",
    zh: "快到点前从下面浮上来一张卡。水漫过剩下的时间，按一下续上，水就退下去。",
  },
  group: "finish",
  requires: ["button", "card"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "A sign-in that expires, seats held for a few minutes, an edit lock with a time limit.", zh: "登录快过期、预留的座位快放掉、编辑锁快到时间。" },
    { en: "There is something the person can do about it, with one press.", zh: "人按一下就能续上的事。" },
  ],
  whenNotToUse: [
    { en: "News that needs no answer. Use `toast-stack`.", zh: "只是告知、不用回应的消息，用 `toast-stack`。" },
    { en: "A decision that has to be made before anything else. Use a dialog, or `confirm`.", zh: "必须先做决定才能继续的事，用对话框或 `confirm`。" },
  ],
  usage: `import { SessionTide } from "@/components/holdfast-ui/session-tide"

<SessionTide
  endsAt={session.expiresAt}
  warnAt={120_000}
  detail="What you have not saved will be lost."
  onExtend={async () => {
    const res = await fetch("/api/session", { method: "POST" })
    if (!res.ok) throw new Error("The server said no.")
    return (await res.json()).expiresAt
  }}
  onLeave={signOut}
  onEnd={signOut}
  labels={{ ended: "You have been signed out" }}
/>`,
  props: [{
    of: "SessionTide",
    items: [
      { name: "endsAt", type: "Date | number", description: { en: "When it ends, on the clock of `Date.now()`. Move it later and the water goes out.", zh: "到期时间，和 `Date.now()` 同一个钟。往后改，水就退下去。" } },
      { name: "onExtend", type: "() => Promise<Date | number | void>", description: { en: "Renews. Resolve with the new end, or change `endsAt` yourself. Reject to say why not.", zh: "续期。返回新的到期时间，或自己改 `endsAt`；失败就 reject，原因会显示出来。" } },
      { name: "warnAt", type: "number", default: "120000", description: { en: "How long before the end the card comes up, in ms.", zh: "提前多久浮出来，毫秒。" } },
      { name: "onEnd", type: "() => void", description: { en: "Once, when the time has run out. A renewal still on its way is waited for, up to 10 s.", zh: "到点时调用一次。续期请求还在路上的话，最多等 10 秒。" } },
      { name: "title", type: "ReactNode", default: "labels.title", description: { en: "What is about to end.", zh: "什么快到点了。" } },
      { name: "detail", type: "ReactNode", description: { en: "What is lost or let go when the time runs out.", zh: "到点会丢掉或放掉什么。" } },
      { name: "leaveLabel", type: "string", default: "labels.leave", description: { en: "The words of the second button.", zh: "第二个按钮的字。" } },
      { name: "onLeave", type: "() => unknown", description: { en: "Ends it now. Without it there is no second button.", zh: "现在就结束。不传就没有第二个按钮。" } },
      { name: "labels", type: "{ title, extend, ended, endedDetail, … }", description: { en: "Replace the built-in texts. `ended` and `endedDetail` are what stands there afterwards.", zh: "换掉自带的文字。`ended` 和 `endedDetail` 是到点以后写的话。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "Into the card and on to its buttons. It never takes the focus by itself.", zh: "进到卡里的按钮。它自己从不抢焦点。" } },
    { keys: "Enter / Space", does: { en: "Presses the button.", zh: "按下按钮。" } },
  ],
  reducedMotion: { en: "The card and the water are simply there, and the level jumps once a second.", zh: "卡片和水面直接到位，水位每秒跳一下。" },
  knobs: [
    { prop: "start", kind: "range", min: 8, max: 120, step: 1, default: 108, unit: "s", label: { en: "Time left", zh: "剩余" } },
    { prop: "warnAt", kind: "range", min: 10, max: 120, step: 5, default: 120, unit: "s", label: { en: "Warn before", zh: "提前" } },
    { prop: "fails", kind: "toggle", default: false, label: { en: "Renewal fails", zh: "续期失败" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
