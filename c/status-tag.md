# Status tag (`status-tag`)

A small tag that says how something is going with a colour and a shape together, and keeps “went up or down” apart from “good or bad”.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/status-tag
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/status-tag
```

## Use

```tsx
import { StatusTag } from "@/components/holdfast-ui/status-tag"

<StatusTag tone="success">Paid</StatusTag>
<StatusTag tone="danger" trend="up">+8% errors</StatusTag>
```

## When to use it

- The state of a row, a card or a job.
- A change in a number: `trend` for the direction, `tone` for whether that is good.

## When to use something else

- Something the user can press or remove. Use a button.
- Categories and labels with no state. Use shadcn/ui `badge`.

## Props

### StatusTag

| Name | Type | Default | What it does |
|---|---|---|---|
| `tone` | `"success" \| "warning" \| "danger" \| "info" \| "progress" \| "neutral"` | `"neutral"` | Whether it is good or bad. Sets colour and icon. |
| `trend` | `"up" \| "down"` |  | Adds an arrow, read aloud as “up” or “down”. A neutral tag then shows only the arrow. |
| `labels` | `{ up, down }` |  | Replace the words read for the arrows. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|

## Reduced motion

The progress icon stands still, and changes are there at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `badge`

## Changes

- 0.3.0, 2026-12-28: A change of state brings its icon in, draws its tick and rolls its number.
- 0.2.0, 2026-12-23: New look: clearer tints, one edge.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, InfoIcon, MinusIcon, OctagonAlertIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Arc, Roll, Tick, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"

export const statusTagLabels = {
  en: { up: "up", down: "down" },
  zh: { up: "上升", down: "下降" },
}

export type StatusTone = "success" | "warning" | "danger" | "info" | "progress" | "neutral"

// Tick, triangle, square, circle, arc, dash: the outlines still differ at 12 px and without colour.
const tones = {
  success: { icon: Tick, look: "border-success-vivid/25 bg-success-vivid/12 text-success" },
  warning: { icon: TriangleAlertIcon, look: "border-warning-vivid/35 bg-warning-vivid/14 text-warning" },
  danger: { icon: OctagonAlertIcon, look: "border-destructive/20 bg-destructive/8 text-destructive" },
  info: { icon: InfoIcon, look: "border-info-vivid/25 bg-info-vivid/10 text-info" },
  // Solid theme pairs: text in the accent colour on its own tint is not sure to be readable.
  progress: { icon: Arc, look: "border-border bg-card text-card-foreground" },
  neutral: { icon: MinusIcon, look: "border-transparent bg-muted text-muted-foreground" },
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
  const changed = useChanged(tone)
  const Arrow = trend === "down" ? ArrowDownIcon : ArrowUpIcon
  return (
    <Badge
      data-tone={tone}
      variant="outline"
      className={cn("relative h-auto transition-colors duration-300 motion-reduce:transition-none min-h-5.5 max-w-full shrink text-left whitespace-normal tabular-nums wrap-anywhere [&>svg]:shrink-0 [&>svg]:stroke-[2.5]", look, className)}
      {...props}
    >
      {/* A neutral tag with a trend shows the arrow alone: the dash would add nothing. */}
      {!(trend && tone === "neutral") && (
        // Keyed, so that a new state brings its icon in and a tick is drawn.
        <Icon key={tone} aria-hidden data-icon="inline-start" {...(tone === "success" && { draw: changed })} className={cn(changed && tone !== "progress" && "animate-hf-pop motion-reduce:animate-none")} />
      )}
      {trend && (
        <>
          <Arrow aria-hidden data-trend={trend} />
          <span className="sr-only">{`${t[trend]} `}</span>
        </>
      )}
      <span className="min-w-0">{typeof children === "string" ? <Roll text={children} /> : children}</span>
    </Badge>
  )
}
```
