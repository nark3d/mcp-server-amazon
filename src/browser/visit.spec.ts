import { describe, expect, it } from 'vitest'
import { refuseUnusable } from './visit.js'

describe('refuseUnusable', () => {
  it('fails a signed-out page with a message that names the login command', () => {
    const refuse = (): void => {
      refuseUnusable('signed-out')
    }
    expect(refuse).toThrow(expect.objectContaining({ code: 'signed-out' }))
    expect(refuse).toThrow(/Run the login command/)
  })

  it('fails a robot check with its own code', () => {
    expect(() => {
      refuseUnusable('robot-check')
    }).toThrow(expect.objectContaining({ code: 'robot-check' }))
  })

  it.each(['signed-in', 'other'] as const)('passes a page that is %s', kind => {
    expect(() => {
      refuseUnusable(kind)
    }).not.toThrow()
  })
})
