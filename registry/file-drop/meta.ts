import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "file-drop",
  title: { en: "File drop", zh: "拖放上传" },
  summary: {
    en: "Drop files, paste them or choose them. The pile of paper opens for what is coming, each file becomes a row whose ground fills up as it is sent, and what is turned away says why.",
    zh: "拖进来、粘贴或点选都行。文件拖到上方时，那叠纸会张开来接；放下后每个文件一行，进度就是这一行的底色；不收的会说清哪个、为什么。",
  },
  group: "enter",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Several files that take a while: attachments, photos, a folder of scans.", zh: "一次好几个、要传一会儿的文件：附件、照片、一批扫描件。" },
    { en: "There are limits, and people should know them before they try.", zh: "有大小、类型、数量的限制，要让人先看到再动手。" },
  ],
  whenNotToUse: [
    { en: "One small file in a long form. A plain file input is enough.", zh: "长表单里只要一个小文件，用普通的文件选择框就够。" },
    { en: "Files that belong to a message. `prompt-box` takes them with it.", zh: "跟着一条消息发出去的文件，用 `prompt-box`。" },
  ],
  usage: `import { FileDrop } from "@/components/holdfast-ui/file-drop"

<FileDrop
  accept=".pdf,image/*"
  maxSize={20 * 1024 * 1024}
  maxFiles={10}
  upload={(file, { onProgress, signal }) => sendToServer(file, onProgress, signal)}
  onFilesChange={(files) => setIds(files.filter((f) => f.status === "done").map((f) => f.result))}
/>`,
  props: [{
    of: "FileDrop",
    items: [
      { name: "label", type: "string", description: { en: "The name for screen readers, read in front of “Choose files”. Inside a `FormRow`, leave it out: the label of the row is taken.", zh: "读屏念的名字，念在「选择文件」前面。放进 `FormRow` 时不用传，会用那一行的标签。" } },
      { name: "upload", type: "(file: File, { onProgress, signal }) => Promise<unknown>", description: { en: "Sends one file. Report how far it is, from 0 to 1, and stop when `signal` says so. The message of an `Error` it throws is shown in the row.", zh: "传一个文件。用 `onProgress` 报进度（0 到 1），`signal` 取消时停下。抛出的 `Error` 会把它的 message 显示在那一行。" } },
      { name: "accept", type: "string", description: { en: "What is let in, written like the `accept` of an input: `.pdf,image/*`.", zh: "收哪些类型，写法和 input 的 `accept` 一样：`.pdf,image/*`。" } },
      { name: "maxSize", type: "number", description: { en: "In bytes, for each file.", zh: "每个文件的上限，单位字节。" } },
      { name: "maxFiles", type: "number", description: { en: "How many there can be in the list.", zh: "列表里最多几个。" } },
      { name: "concurrency", type: "number", default: "3", description: { en: "How many are sent at the same time. The others wait.", zh: "同时传几个，其余排队。" } },
      { name: "defaultFiles", type: "{ name, size, type?, url?, result? }[]", description: { en: "What is already there from an earlier visit. `url` is a picture of it, `result` what `upload` gave back at the time.", zh: "以前传过、已经在的文件。`url` 是缩略图地址，`result` 是当时 `upload` 返回的东西。" } },
      { name: "onFilesChange", type: "(files: DroppedFile[]) => void", description: { en: "When a file comes, starts, is done, fails or goes. Each has a `status`, and `result` is what `upload` gave back.", zh: "文件加入、开始、传好、失败、移除时调用。每个带 `status`，`result` 是 `upload` 返回的东西。" } },
      { name: "name", type: "string", description: { en: "Sends the `result` of every uploaded file with a form, all under this name, where it is a text or a number.", zh: "随表单提交每个传好的文件的 `result`（文字或数字），都用这个名字。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Files can be neither added nor removed, and are not sent with a form. What is on its way still arrives.", zh: "不能加、不能删，也不随表单提交。正在传的会传完。" } },
      { name: "labels", type: "{ drop, choose, limits, … }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter / Space", does: { en: "On the box: opens the file dialog.", zh: "焦点在框上时：打开选文件的窗口。" } },
    { keys: "Ctrl V / ⌘ V", does: { en: "Adds files from the clipboard, a screenshot for example.", zh: "把剪贴板里的文件加进来，比如截图。" } },
    { keys: "Tab", does: { en: "Goes through the rows: try again, cancel or remove.", zh: "依次走过每一行的重试、取消、移除。" } },
    { keys: "Escape", does: { en: "While dragging: nothing is added, and the pile closes again.", zh: "拖着的时候：什么都不加，纸叠合上。" } },
  ],
  reducedMotion: { en: "The dashes stand still, rows and progress are simply there.", zh: "虚线不走，行和进度直接到位。" },
  knobs: [
    { prop: "maxFiles", kind: "range", min: 1, max: 12, step: 1, default: 8, label: { en: "At most", zh: "最多几个" } },
    { prop: "concurrency", kind: "range", min: 1, max: 4, step: 1, default: 2, label: { en: "At the same time", zh: "同时传几个" } },
    { prop: "breaks", kind: "toggle", default: true, label: { en: "One of them fails", zh: "有一个会断" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
