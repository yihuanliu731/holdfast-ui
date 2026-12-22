import { Trash2, X } from "lucide-react"
export const A = (props: { label: string }) => (
  <>
    <Button size="icon" aria-label="Delete"><Trash2 /></Button>
    <Button><Trash2 /> Delete</Button>
    <Button><X /><span className="sr-only">Close</span></Button>
    <Button>{props.label}</Button>
    <Button size="icon" {...props} />
    <Dialog.Close render={<Button size="icon-sm" aria-label="Close" />}><X /></Dialog.Close>
    <ToastClose render={<Button size="icon-sm" />} />
  </>
)
export const B = ({ render = <Button size="icon-sm" /> }) => render
