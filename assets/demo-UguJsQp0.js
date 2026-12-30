const e=`import * as React from "react"

import { CodeInput } from "@/registry/base-nova/components/holdfast-ui/code-input"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ length = 6, grouped = true, accept = "digits", disabled = false }: { length?: number; grouped?: boolean; accept?: "digits" | "alphanumeric"; disabled?: boolean }) {
  const t = useT()
  const right = accept === "digits" ? "24681357".slice(0, length) : "K7M2P9XA".slice(0, length)
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-xl bg-card p-5 shadow-sm ring-1 ring-foreground/8">
      <div className="flex flex-col gap-1">
        <span className="text-base font-semibold">{t("Check your phone", "看一下手机")}</span>
        <span className="text-sm text-muted-foreground">{t("We sent a code to the number that ends in 42. For this example it is ", "验证码已发到尾号 42 的手机。这里的例子用 ")}<span className="font-medium text-foreground tabular-nums">{right}</span>{t(".", "。")}</span>
      </div>
      <CodeInput
        key={\`\${length}\${accept}\`}
        group={grouped ? Math.ceil(length / 2) : 0}
        onComplete={async (code) => { await wait(1300); return code === right }}
        onResend={() => wait(400)}
        resendAfter={20}
        {...{ length, accept, disabled }}
      />
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <CodeInput length={8} group={4} accept="alphanumeric" defaultValue="WMWMWMWM" />
      <CodeInput
        defaultValue="12345"
        onComplete={async () => { await wait(200); throw new Error(t("This code was sent more than ten minutes ago and has run out. Ask for a new one below, and use the newest message you get.", "这个验证码是十多分钟前发的，已经过期了。在下面重新发送一个，以收到的最新一条为准。")) }}
        onResend={() => {}}
        labels={{ checking: t("Checking with the server on the other side of the world…", "正在和地球另一边的服务器核对…") }}
      />
      <CodeInput length={4} disabled defaultValue="12" onResend={() => {}} resendAfter={0} />
    </div>
  )
}

function Checked({ delay = 300, resendAfter, way = 0, takes = () => true }: { delay?: number; resendAfter?: number; /** How long the new code takes to be sent. */ way?: number; takes?: (value: string) => boolean }) {
  const [log, setLog] = React.useState<string[]>([])
  const [value, setValue] = React.useState("")
  const [sent, setSent] = React.useState(0)
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CodeInput group={3} name="code" value={value} onValueChange={(v) => { if (takes(v)) setValue(v) }} onComplete={async (code) => { setLog((l) => [...l, code]); await wait(delay); return code === "246813" }} onResend={resendAfter === undefined ? undefined : async () => { if (way) await wait(way); setSent((n) => n + 1) }} resendAfter={resendAfter} />
      <output data-testid="value">{value}</output>
      <output data-testid="log">{log.join(",")}</output>
      <output data-testid="sent">{sent}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  checked: () => <Checked />,
  resend: () => <Checked resendAfter={2} />,
  // The new code is on its way while the old one is typed.
  late: () => <Checked resendAfter={0} way={1500} delay={100} />,
  // The page takes no 9.
  refused: () => <Checked takes={(v) => !v.includes("9")} />,
  form: () => (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <FormRow label="Code from the letter" hint="It is on the last page." error="Fill in all four." required>{(control) => <CodeInput {...control} name="letter" length={4} />}</FormRow>
      <CodeInput label="Invite code" length={4} />
      <CodeInput labels={{ name: "Gift code" }} length={4} />
    </div>
  ),
  letters: () => <CodeInput accept="alphanumeric" length={5} />,
}
`;export{e as default};
