import { describe, expect, it } from 'vitest'
import { cleanText, LONGEST_TEXT } from './clean-text.js'

describe('cleanText', () => {
  it('collapses white space', () => {
    expect(cleanText('  Test \n\t Kettle  ')).toBe('Test Kettle')
  })

  it('drops characters nobody can see', () => {
    expect(cleanText('Test​ Kettle‮\u0007')).toBe('Test Kettle')
  })

  it('cuts text that is longer than a title or a price line needs to be', () => {
    const cut = cleanText('a'.repeat(LONGEST_TEXT + 50))
    expect(cut).toHaveLength(LONGEST_TEXT)
    expect(cut.endsWith('…')).toBe(true)
  })

  it('leaves ordinary text alone', () => {
    expect(cleanText('Anker USB C Cable (2-Pack, 1.8 m) £9.98')).toBe('Anker USB C Cable (2-Pack, 1.8 m) £9.98')
  })
})
