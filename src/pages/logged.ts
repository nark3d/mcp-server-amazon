import type { Extracted } from './page-reader.js'

export function logged<T>(extracted: Extracted<T>): T {
  for (const { field, selector } of extracted.fallbacks) {
    console.error(`[INFO] Fallback selector used for ${field}: ${selector}`)
  }
  return extracted.value
}
