import type { ElementHandle } from 'puppeteer'
import { describe, expect, it } from 'vitest'
import { firstShown, waitUntilShown, type PageOnDisplay } from './shown.js'

function element(isShown: boolean): ElementHandle {
  return { isVisible: () => Promise.resolve(isShown) } as unknown as ElementHandle
}

function pageWith(elements: readonly ElementHandle[]): PageOnDisplay {
  return {
    $$: () => Promise.resolve(elements),
    waitForFunction: () => Promise.reject(new Error('Waiting failed: timeout')),
  } as unknown as PageOnDisplay
}

describe('firstShown', () => {
  it('passes over the elements the page keeps hidden', async () => {
    const shown = element(true)
    expect(await firstShown(pageWith([element(false), shown, element(true)]), 'button')).toBe(shown)
  })

  it('gives nothing when every element is hidden', async () => {
    expect(await firstShown(pageWith([element(false), element(false)]), 'button')).toBeUndefined()
  })
})

describe('waitUntilShown', () => {
  it('stops waiting without an error when nothing is shown in time', async () => {
    await expect(waitUntilShown(pageWith([]), 'button', 1)).resolves.toBeUndefined()
  })
})
