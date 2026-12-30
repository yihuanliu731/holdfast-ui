const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { DialogClose } from "@/registry/base-nova/ui/dialog"
import { Input } from "@/registry/base-nova/ui/input"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { AdaptiveDialog, type AdaptiveDialogProps } from "@/registry/base-nova/components/holdfast-ui/adaptive-dialog"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const Field = ({ label }: { label: string }) => (
  <label className="flex flex-col gap-1.5">
    {label}
    <Input />
  </label>
)

function Actions() {
  const t = useT()
  return (
    <>
      <DialogClose render={<Button variant="outline" />}>{t("Cancel", "取消")}</DialogClose>
      <Button>{t("Save", "保存")}</Button>
    </>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ fields = 3, ...props }: { fields?: number } & Partial<AdaptiveDialogProps>) {
  const t = useT()
  const names = [t("Name", "名称"), t("Address", "地址"), t("Owner", "负责人")]
  return (
    <AdaptiveDialog title={t("Edit project", "编辑项目")} description={t("Changes show up for everyone on the team.", "改动会同步给团队里的所有人。")} footer={<Actions />} trigger={<Button variant="outline">{t("Edit project", "编辑项目")}</Button>} {...props}>
      <div className="flex flex-col gap-4">
        {Array.from({ length: fields }, (_, i) => (
          <Field key={i} label={names[i] ?? t(\`Field \${i + 1}\`, \`字段 \${i + 1}\`)} />
        ))}
      </div>
    </AdaptiveDialog>
  )
}

function Empty() {
  const t = useT()
  return <AdaptiveDialog title={t("Nothing here yet", "这里还没有内容")} trigger={<Button variant="outline">{t("Open", "打开")}</Button>} />
}

function Worst() {
  const t = useT()
  const [open, setOpen] = React.useState(true)
  return (
    <AdaptiveDialog
      open={open}
      onOpenChange={setOpen}
      size="sm"
      title={t(\`Rename \${"averyveryverylongprojectname".repeat(4)}\`, \`重命名\${"名字特别特别长的项目".repeat(6)}\`)}
      description={t("This description goes on and on, because somebody pasted a whole paragraph of background into the one field that was meant to hold a single short line.", "这段说明很长很长，因为有人把一整段背景介绍都贴进了本来只该写一句话的输入框里，读起来一眼看不到头。")}
      footer={<Actions />}
    >
      <div className="flex flex-col gap-4">
        <p>{t("unbroken".repeat(40), "中间没有任何停顿的一长串文字".repeat(12))}</p>
        {Array.from({ length: 30 }, (_, i) => (
          <Field key={i} label={t(\`Field \${i + 1}\`, \`字段 \${i + 1}\`)} />
        ))}
      </div>
    </AdaptiveDialog>
  )
}

function Guarded({ answer }: { answer: () => boolean | Promise<boolean> }) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Playground open={open} onOpenChange={setOpen} beforeClose={answer} trigger={<Button variant="outline">{t("Edit project", "编辑项目")}</Button>} />
      <output data-testid="state">{open ? "open" : "closed"}</output>
    </>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  side: () => <Playground placement="side" />,
  refusing: () => <Guarded answer={() => false} />,
  slowRefusal: () => <Guarded answer={() => new Promise((done) => setTimeout(() => done(false), 200))} />,
  slowApproval: () => <Guarded answer={() => new Promise((done) => setTimeout(() => done(true), 200))} />,
  reading: () => (
    <AdaptiveDialog title="Terms" trigger={<Button variant="outline">Read the terms</Button>}>
      {Array.from({ length: 40 }, (_, i) => (
        <p key={i}>Paragraph {i + 1} of the terms of service.</p>
      ))}
    </AdaptiveDialog>
  ),
  vanishing: () => {
    const [open, setOpen] = React.useState(false)
    const [used, setUsed] = React.useState(false)
    return (
      <>
        {!used && <Button onClick={() => (setOpen(true), setUsed(true))}>Open once</Button>}
        <AdaptiveDialog open={open} onOpenChange={setOpen} title="One time only">
          This button does not come back.
        </AdaptiveDialog>
      </>
    )
  },
  empty: () => <Empty />,
  worst: () => <Worst />,
}
`;export{e as default};
