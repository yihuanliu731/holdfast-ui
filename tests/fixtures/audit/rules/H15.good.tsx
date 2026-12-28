import { ArrowRight, ChevronRightIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
export const A = () => <Button><PlusIcon aria-hidden /> Add a member</Button>
export const B = () => <Button>Next <ChevronRightIcon aria-hidden /></Button>
export const C = () => <Button size="icon" aria-label="Go"><ArrowRight aria-hidden /></Button>
export const D = () => <p>From 12 → 8</p>
