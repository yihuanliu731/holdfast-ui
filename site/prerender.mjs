// Writes every page of the site as static HTML, so it can be read without JavaScript.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { build } from "vite"

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export async function prerender({ configFile, outDir }) {
  const temp = path.join(outDir, ".ssr")
  await build({
    configFile,
    logLevel: "warn",
    build: { ssr: "src/entry-server.tsx", outDir: temp, emptyOutDir: true, copyPublicDir: false },
    ssr: { noExternal: true },
  })
  const { pages, render } = await import(pathToFileURL(path.join(temp, "entry-server.js")).href)
  const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8")
  for (const page of [...pages(), "404/"]) {
    const { html, title, description, lang, alternates, hidden } = await render(page)
    const head = [
      `<title>${escape(title)}</title>`,
      `<meta name="description" content="${escape(description)}" />`,
      ...alternates.map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${a.href}" />`),
      hidden ? '<meta name="robots" content="noindex" />' : "",
    ].join("\n    ")
    const out = template
      .replace('<html lang="en">', `<html lang="${lang}">`)
      .replace("<!--head-->", () => head)
      .replace("<!--app-->", () => html)
    // GitHub Pages serves 404.html from the root for any unknown address.
    const file = page === "404/" ? "404.html" : path.join(page, "index.html")
    fs.mkdirSync(path.dirname(path.join(outDir, file)), { recursive: true })
    fs.writeFileSync(path.join(outDir, file), out)
  }
  fs.rmSync(temp, { recursive: true, force: true })
}
