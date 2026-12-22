import path from "node:path"
import { fileURLToPath } from "node:url"
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
export const alias = [
  { find: /^@\/registry\/base-nova\/ui\/(.*)$/, replacement: `${root}/site/src/components/ui/$1` },
  { find: /^@\/registry\/base-nova\/components\/holdfast-ui\/(.*)$/, replacement: `${root}/registry/$1/component.tsx` },
  { find: /^@\/registry\/base-nova\/lib\/holdfast-ui\/(.*)$/, replacement: `${root}/registry/lib/$1` },
  { find: /^@\/(.*)$/, replacement: `${root}/site/src/$1` },
]
