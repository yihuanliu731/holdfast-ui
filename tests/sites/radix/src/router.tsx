import { useEffect, useState, type ReactNode } from "react"

export function navigate(to: string) {
  history.pushState(null, "", to)
  dispatchEvent(new PopStateEvent("popstate"))
}

export function usePath() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const sync = () => setPath(location.pathname)
    addEventListener("popstate", sync)
    return () => removeEventListener("popstate", sync)
  }, [])
  return path
}

export function Link({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey) return
        e.preventDefault()
        navigate(to)
      }}
    >
      {children}
    </a>
  )
}
