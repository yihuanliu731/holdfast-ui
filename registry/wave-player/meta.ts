import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "wave-player",
  title: { en: "Wave player", zh: "声音波形" },
  summary: {
    en: "Plays a voice message along its own waveform. The bars rise towards the pointer and show the time there; press and drag to find the place.",
    zh: "带波形的语音播放条。鼠标移上去，竖条朝它抬起来，并显示那一刻的时间；按住就能拖着找位置。",
  },
  group: "show",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Voice messages, recorded calls, interviews: speech that people jump around in.", zh: "语音消息、通话录音、采访：听的时候会跳着找的人声。" },
    { en: "Several recordings on one page. Starting one stops the others.", zh: "一页有好几段录音，放一段，别的自动停。" },
  ],
  whenNotToUse: [
    { en: "A short signal, such as a notification. Use an `<audio>` element without controls.", zh: "提示音这类短声音，用不带控件的 `<audio>`。" },
    { en: "Video. Use the browser's own controls.", zh: "视频，用浏览器自带的控件。" },
  ],
  usage: `import { peaksOf, WavePlayer } from "@/components/holdfast-ui/wave-player"

// Once, when the recording is uploaded. Store the result next to it.
const peaks = await peaksOf(file)

<WavePlayer label="Voice message from Mara" src={note.url} peaks={note.peaks} duration={note.seconds} />`,
  props: [{
    of: "WavePlayer",
    items: [
      { name: "label", type: "string", description: { en: "What is played. The name of the player for screen readers.", zh: "放的是什么，也是读屏软件念的名字。" } },
      { name: "src", type: "string", description: { en: "The address of the recording.", zh: "录音的地址。" } },
      { name: "peaks", type: "number[]", description: { en: "The loudness from start to end, each between 0 and 1. Left out, the whole recording is fetched to work it out, so pass it when there are many.", zh: "从头到尾的音量，每个 0 到 1。不传就把整段录音取回来现算，所以条数多时最好传。" } },
      { name: "duration", type: "number", description: { en: "The length in seconds, when it is known before the recording is loaded.", zh: "总秒数。录音还没加载就知道时传。" } },
      { name: "position", type: "number", description: { en: "In seconds. With it there is no sound: the player only shows where another one is, and goes back if that one does not follow a jump.", zh: "当前秒数。传了它就不发声，只用来显示别处正在播的位置；拖过去而那边没跟上，会自己退回来。" } },
      { name: "playing", type: "boolean", description: { en: "Together with `position`: whether the other one is playing.", zh: "和 `position` 一起用：别处是不是正在播。" } },
      { name: "onPlayingChange", type: "(playing: boolean) => void", description: { en: "When it starts and when it stops, whatever the reason.", zh: "开始和停下时调用，不管因为什么。" } },
      { name: "onPositionChange", type: "(seconds: number) => void", description: { en: "About four times a second while it plays, and after every jump.", zh: "播放时每秒约四次，跳转后也会调用。" } },
      { name: "rates", type: "number[]", default: "[1, 1.5, 2]", description: { en: "The speeds the button goes through. With only one there is no button.", zh: "倍速按钮依次切换的档位，只给一个就不显示按钮。" } },
      { name: "labels", type: "{ play, pause, position, at, speed, failed, retry }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Space", does: { en: "Plays and pauses, on the button and on the waveform.", zh: "播放或暂停，焦点在按钮或波形上都行。" } },
    { keys: "← →", does: { en: "Five seconds back or forward.", zh: "后退或前进 5 秒。" } },
    { keys: "Home / End", does: { en: "To the start or the end.", zh: "到开头或结尾。" } },
    { keys: "Escape", does: { en: "During a drag: back to where it was, and playing on.", zh: "拖动时：回到原来的位置接着放。" } },
  ],
  reducedMotion: { en: "The played part still grows, but the bars keep still and the button changes at once.", zh: "已播的部分照样变长，竖条不起伏，按钮直接换图标。" },
  knobs: [{ prop: "speeds", kind: "toggle", default: true, label: { en: "Speed button", zh: "倍速按钮" } }],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
