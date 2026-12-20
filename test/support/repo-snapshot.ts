import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const NOT_WATCHED = new Set(['node_modules', '.git'])

function describe(path: string): string {
  const { size, mtimeMs } = statSync(path)
  return `${path} ${String(size)} ${String(mtimeMs)}`
}

export function repoSnapshot(folder: string = process.cwd()): string[] {
  return readdirSync(folder, { withFileTypes: true })
    .filter(entry => !NOT_WATCHED.has(entry.name))
    .flatMap(entry => {
      const path = join(folder, entry.name)
      return entry.isDirectory() ? repoSnapshot(path) : [describe(path)]
    })
}
