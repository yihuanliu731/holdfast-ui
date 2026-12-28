/** Every address and version the site prints. Change them here. */
export const VERSION = "0.3.1"
export const REPO = "yihuanliu731/holdfast-ui"
export const REPO_URL = `https://github.com/${REPO}`
export const SITE_URL = "https://holdfast.yihuanliu.com"
/** Where components are fetched from. It is written into the projects of other people, so it stays, whatever happens to the domain above. GitHub leads from here to there. */
export const REGISTRY_URL = "https://yihuanliu731.github.io/holdfast-ui/r/{style}/{name}.json"

/** Until the package is on npm, commands name the tagged GitHub source, so nobody can squat the name. */
export const CLI = `npx github:${REPO}#v${VERSION}`

/** Once `init` has put it into the project. */
export const LOCAL = "npx --no-install holdfast-ui"

export const registryAdd = `npx shadcn@latest registry add "@holdfast-ui=${REGISTRY_URL}"`
export const shadcnAdd = (name: string) => `npx shadcn@latest add @holdfast-ui/${name}`
export const cliAdd = (name: string) => `${CLI} add @holdfast-ui/${name}`
export const skillsAdd = `npx skills add ${REPO}#v${VERSION}`
