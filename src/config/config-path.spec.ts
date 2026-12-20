import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { configPath } from './config-path.js'

describe('configPath', () => {
  it('is in the home folder by default', () => {
    expect(configPath({}, '/home/someone')).toBe(join('/home/someone', '.mcp-server-amazon', 'config.json'))
  })

  it('is wherever MCP_AMAZON_CONFIG points', () => {
    expect(configPath({ MCP_AMAZON_CONFIG: '/elsewhere/c.json' }, '/home/someone')).toBe('/elsewhere/c.json')
  })
})
