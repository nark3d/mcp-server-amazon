import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export function readFixture(name: string): string {
  return readFileSync(fileURLToPath(new URL(name, import.meta.url)), 'utf8')
}
