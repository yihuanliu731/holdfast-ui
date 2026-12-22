import { useEffect, useState, type ComponentProps } from "react"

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

export function Link({ href, onClick, ...props }: ComponentProps<"a"> & { href: string }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey) return
        e.preventDefault()
        navigate(href)
      }}
      {...props}
    />
  )
}
