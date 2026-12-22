import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { DialogClose } from "@/registry/base-nova/ui/dialog"
import { Input } from "@/registry/base-nova/ui/input"
import { AdaptiveDialog, type AdaptiveDialogProps } from "@/registry/base-nova/components/holdfast-ui/adaptive-dialog"

const Field = ({ label }: { label: string }) => (
  <label className="flex flex-col gap-1.5">
    {label}
    <Input />
  </label>
)

const actions = (
  <>
    <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
    <Button>Save</Button>
  </>
)

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ fields = 3, ...props }: { fields?: number } & Partial<AdaptiveDialogProps>) {
  return (
    <AdaptiveDialog title="Edit project" description="Changes show up for everyone on the team." footer={actions} trigger={<Button variant="outline">Edit project</Button>} {...props}>
      <div className="flex flex-col gap-4">
        {Array.from({ length: fields }, (_, i) => (
          <Field key={i} label={["Name", "Address", "Owner"][i] ?? `Field ${i + 1}`} />
        ))}
      </div>
    </AdaptiveDialog>
  )
}

function Guarded({ answer }: { answer: () => boolean | Promise<boolean> }) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Playground open={open} onOpenChange={setOpen} beforeClose={answer} trigger={<Button variant="outline">Edit project</Button>} />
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
  empty: () => <AdaptiveDialog title="Nothing here yet" trigger={<Button variant="outline">Open</Button>} />,
  worst: () => {
    const [open, setOpen] = React.useState(true)
    return (
      <AdaptiveDialog
        open={open}
        onOpenChange={setOpen}
        size="sm"
        title={`Rename ${"averyveryverylongprojectname".repeat(4)}`}
        description="This description goes on and on, because somebody pasted a whole paragraph of background into the one field that was meant to hold a single short line."
        footer={actions}
      >
        <div className="flex flex-col gap-4">
          <p>{"unbroken".repeat(40)}</p>
          {Array.from({ length: 30 }, (_, i) => (
            <Field key={i} label={`Field ${i + 1}`} />
          ))}
        </div>
      </AdaptiveDialog>
    )
  },
}
