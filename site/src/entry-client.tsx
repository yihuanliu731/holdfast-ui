import { createRoot, hydrateRoot } from "react-dom/client"
import "./site.css"
import { pathOf, route } from "./routes"

const root = document.getElementById("root")!
// The page's own code is loaded first, so hydration finds the same markup.
const { element, title, lang } = await route(pathOf(location.pathname))
if (root.firstElementChild) hydrateRoot(root, element)
else {
  // The dev server has no prerendered HTML.
  document.title = title
  document.documentElement.lang = lang
  createRoot(root).render(element)
}
