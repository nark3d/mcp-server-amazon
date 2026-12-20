import type { ElementHandle, Page } from 'puppeteer'

type Scope = Page | ElementHandle

export async function firstMatch(scope: Scope, selectors: readonly string[]): Promise<ElementHandle | undefined> {
  for (const [index, selector] of selectors.entries()) {
    const handle = await scope.$(selector)
    if (handle !== null) return noted(handle, selector, index)
  }
  return undefined
}

function noted(handle: ElementHandle, selector: string, index: number): ElementHandle {
  if (index > 0) console.error(`[INFO] Fallback selector used for a button: ${selector}`)
  return handle
}
