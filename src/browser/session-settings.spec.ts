import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { idleMs, sessionSettings } from './session-settings.js'

describe('idleMs', () => {
  it('is five minutes by default', () => {
    expect(idleMs({})).toBe(300_000)
  })

  it('is what MCP_AMAZON_IDLE_MS asks for', () => {
    expect(idleMs({ MCP_AMAZON_IDLE_MS: '250' })).toBe(250)
  })

  it.each(['soon', '0', '-5'])('falls back to the default for %s', value => {
    expect(idleMs({ MCP_AMAZON_IDLE_MS: value })).toBe(300_000)
  })
})

describe('sessionSettings', () => {
  it('puts the profile next to the config file', () => {
    const settings = sessionSettings({ MCP_AMAZON_CONFIG: join('/elsewhere', 'c.json') }, '/home/someone')
    expect(settings.profileDir).toBe(join('/elsewhere', 'profile'))
  })
})
