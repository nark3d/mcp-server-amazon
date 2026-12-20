import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export type KeepPage = (url: string, html: string) => void

const OWNER_ONLY_FOLDER = 0o700
const OWNER_ONLY_FILE = 0o600

const keepNothing: KeepPage = () => undefined

export function diagnosticsDir(configFile: string): string {
  return join(dirname(configFile), 'diagnostics')
}

function fileName(url: string, savedAt: Date): string {
  const stamp = savedAt.toISOString().replace(/[:.]/g, '-')
  const path = new URL(url).pathname.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `${stamp}-${path}.html`
}

export function pageKeeper(isOn: boolean, folder: string, now: () => Date = () => new Date()): KeepPage {
  if (!isOn) return keepNothing
  return (url, html) => {
    mkdirSync(folder, { recursive: true, mode: OWNER_ONLY_FOLDER })
    writeFileSync(join(folder, fileName(url, now())), html, { mode: OWNER_ONLY_FILE })
  }
}
