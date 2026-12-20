import { describe, expect, it } from 'vitest'
import { needsChangelogEntry } from './changelog-rule.js'

describe('needsChangelogEntry', () => {
  it.each([
    { files: ['src/cart.ts'], expected: true },
    { files: ['src/cart.ts', 'README.md'], expected: true },
    { files: ['src/cart.ts', 'CHANGELOG.md'], expected: false },
    { files: ['README.md'], expected: false },
    { files: ['docs/src/notes.md'], expected: false },
    { files: [], expected: false },
  ])('answers $expected for $files', ({ files, expected }) => {
    expect(needsChangelogEntry(files)).toBe(expected)
  })
})
