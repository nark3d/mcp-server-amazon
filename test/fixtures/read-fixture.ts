import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** Reads a hand-made page from this folder. Every name, address and order number in them is fake. */
export function readFixture(name: string): string {
  return readFileSync(fileURLToPath(new URL(name, import.meta.url)), 'utf8')
}
