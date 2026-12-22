declare module "virtual:showcase/*" {
  import type * as React from "react"
  export const Button: React.ComponentType<{ variant?: string; size?: string; children?: React.ReactNode }>
}
