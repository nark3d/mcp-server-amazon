import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { idleMs, profileWaitMs, sessionSettings } from './session-settings.js'

describe('idleMs', () => {
  it('is ten seconds by default', () => {
    expect(idleMs({})).toBe(10_000)
  })

  it('is what MCP_AMAZON_IDLE_MS asks for', () => {
    expect(idleMs({ MCP_AMAZON_IDLE_MS: '250' })).toBe(250)
  })

  it.each(['soon', '0', '-5'])('falls back to the default for %s', value => {
    expect(idleMs({ MCP_AMAZON_IDLE_MS: value })).toBe(10_000)
  })
})

describe('sessionSettings', () => {
  it('puts the profile next to the config file', () => {
    const settings = sessionSettings({ MCP_AMAZON_CONFIG: join('/elsewhere', 'c.json') }, '/home/someone')
    expect(settings.profileDir).toBe(join('/elsewhere', 'profile'))
  })
})

describe('profileWaitMs', () => {
  it('lets a server wait a minute for the profile and the login window two', () => {
    expect(profileWaitMs({}, 'headless')).toBe(60_000)
    expect(profileWaitMs({}, 'visible')).toBe(120_000)
  })

  it('is what MCP_AMAZON_PROFILE_WAIT_MS asks for', () => {
    expect(profileWaitMs({ MCP_AMAZON_PROFILE_WAIT_MS: '500' }, 'visible')).toBe(500)
  })
})
