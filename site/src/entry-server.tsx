import { renderToString } from "react-dom/server"
import { route } from "./routes"

export { pages } from "./routes"

export async function render(path: string) {
  const { element, ...head } = await route(path)
  return { ...head, html: renderToString(element) }
}
