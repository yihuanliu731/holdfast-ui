import { read, write } from "./client"
import { db } from "./data"
import type { Settings } from "./types"

export const getSettings = () => read("getSettings", () => db.settings)
export const saveSettings = (next: Settings) => write("saveSettings", () => Object.assign(db.settings, next))
