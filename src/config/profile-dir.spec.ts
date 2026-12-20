import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { profileDir } from './profile-dir.js'

describe('profileDir', () => {
  it('is the profile folder next to the config file', () => {
    const configFile = join('/home/someone', '.mcp-server-amazon', 'config.json')
    expect(profileDir(configFile)).toBe(join('/home/someone', '.mcp-server-amazon', 'profile'))
  })
})
