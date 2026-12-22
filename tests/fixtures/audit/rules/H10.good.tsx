export const A = ({ open }: { open: () => void }) => (
  <>
    <Button onClick={open}>Open</Button>
    <div onClick={(e) => e.stopPropagation()}>text</div>
    <div onClick={(e) => { if ((e.target as Element).closest("button")) return; e.currentTarget.querySelector("input")?.focus() }}><Input /></div>
  </>
)
