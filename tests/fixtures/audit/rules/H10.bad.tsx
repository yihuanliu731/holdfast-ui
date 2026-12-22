export const A = ({ open }: { open: () => void }) => (
  <>
    <div onClick={open}>Open</div>
    <span role="button" tabIndex={0} onClick={open}>Open</span>
  </>
)
