"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, InfoIcon, LoaderCircleIcon, MinusIcon, SquareXIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/registry/base-nova/ui/badge"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"

export const statusTagLabels = {
  en: { up: "up", down: "down" },
  zh: { up: "上升", down: "下降" },
}

export type StatusTone = "success" | "warning" | "danger" | "info" | "progress" | "neutral"

// Tick, triangle, square, circle, arc, dash: the outlines still differ at 12 px and without colour.
const tones = {
  success: { icon: CheckIcon, look: "bg-success/8 text-success ring-success/20 dark:bg-success/15" },
  warning: { icon: TriangleAlertIcon, look: "bg-chart-3/14 text-warning ring-chart-3/30" },
  danger: { icon: SquareXIcon, look: "bg-destructive/8 text-destructive ring-destructive/20 dark:bg-destructive/15" },
  info: { icon: InfoIcon, look: "bg-info/8 text-info ring-info/20 dark:bg-info/15" },
  // Solid theme pairs: text in the accent colour on its own tint is not sure to be readable.
  progress: { icon: LoaderCircleIcon, look: "bg-card text-card-foreground ring-border" },
  neutral: { icon: MinusIcon, look: "bg-muted text-muted-foreground ring-border" },
}

export interface StatusTagProps extends Omit<React.ComponentProps<typeof Badge>, "variant" | "render"> {
  /** Whether it is good or bad. */
  tone?: StatusTone
  /** Which way a number went. Says nothing about whether that is good. */
  trend?: "up" | "down"
  labels?: Partial<(typeof statusTagLabels)["en"]>
}

export function StatusTag({ tone = "neutral", trend, labels, className, children, ...props }: StatusTagProps) {
  const t = useLabels(statusTagLabels, labels)
  const { icon: Icon, look } = tones[tone]
  const Arrow = trend === "down" ? ArrowDownIcon : ArrowUpIcon
  return (
    <Badge
      data-tone={tone}
      variant="outline"
      className={cn("relative h-auto min-h-5.5 max-w-full ring-1 ring-inset shrink border-transparent text-left whitespace-normal tabular-nums wrap-anywhere [&>svg]:shrink-0", look, className)}
      {...props}
    >
      {/* A neutral tag with a trend shows the arrow alone: the dash would add nothing. */}
      {!(trend && tone === "neutral") && <Icon aria-hidden data-icon="inline-start" className={cn(tone === "progress" && "animate-spin motion-reduce:animate-none")} />}
      {trend && (
        <>
          <Arrow aria-hidden data-trend={trend} />
          <span className="sr-only">{`${t[trend]} `}</span>
        </>
      )}
      <span className="min-w-0">{children}</span>
    </Badge>
  )
}
