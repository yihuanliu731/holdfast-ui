import { ArrowRight, ArrowUpRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
export const A = () => <Button>Learn more <ArrowRight className="size-4" /></Button>
export const B = () => <a href="/docs">Docs<ArrowUpRightIcon aria-hidden /></a>
export const C = () => <a href="/all">All releases →</a>
