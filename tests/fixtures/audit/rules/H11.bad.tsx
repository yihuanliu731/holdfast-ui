import { Trash2, X } from "lucide-react"
export const A = ({ open }: { open: boolean }) => (
  <>
    <Button size="icon"><Trash2 /></Button>
    <Button>{open ? <X /> : <MenuIcon />}</Button>
    <Dialog.Close render={<Button size="icon-sm" />}><X /></Dialog.Close>
    <Button size="icon-xs" />
  </>
)
