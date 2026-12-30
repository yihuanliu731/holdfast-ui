# 状态标记 (`status-tag`)

用颜色加形状说明事情进展如何的小标记，涨跌和好坏分开表示。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/status-tag
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/status-tag
```

## 用法

```tsx
import { StatusTag } from "@/components/holdfast-ui/status-tag"

<StatusTag tone="success">Paid</StatusTag>
<StatusTag tone="danger" trend="up">+8% errors</StatusTag>
```

## 什么时候用

- 一行、一张卡片或一个任务的状态。
- 数字的变化：`trend` 表示方向，`tone` 表示是好是坏。

## 什么时候别用

- 能点、能删的东西。用按钮。
- 没有状态含义的分类和标签。用 shadcn/ui 的 `badge`。

## 参数

### StatusTag

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `tone` | `"success" \| "warning" \| "danger" \| "info" \| "progress" \| "neutral"` | `"neutral"` | 是好是坏，决定颜色和图标。 |
| `trend` | `"up" \| "down"` |  | 加一个箭头，读屏念「上升」或「下降」。中性标记此时只显示箭头。 |
| `labels` | `{ up, down }` |  | 换掉箭头读出来的词。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|

## 减少动画时

进度图标停住不转，变化直接到位。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `badge`

## 更新记录

- 0.3.0, 2026-12-28: 状态一变，图标弹进来，勾画出来，数字滚过去。
- 0.2.0, 2026-12-23: 新外观：底色更清楚，只有一道边。
- 0.1.0, 2026-12-23: 第一版。

## 源码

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
