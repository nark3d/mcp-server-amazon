import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadConfig } from './load-config.js'

function fileContaining(text: string): string {
  const path = join(mkdtempSync(join(tmpdir(), 'mcp-amazon-')), 'config.json')
  writeFileSync(path, text)
  return path
}

describe('loadConfig', () => {
  it('reads a valid file', () => {
    const result = loadConfig(fileContaining('{ "domain": "amazon.co.uk" }'))
    expect(result).toMatchObject({ ok: true, config: { domain: 'amazon.co.uk' } })
  })

  it('names the path to create when there is no file', () => {
    const missing = join(tmpdir(), 'mcp-amazon-missing', 'config.json')
    const result = loadConfig(missing)
    expect(result).toMatchObject({ ok: false })
    expect(result).toHaveProperty('problem', expect.stringContaining(missing))
  })

  it('refuses a file that is not JSON', () => {
    const path = fileContaining('{ domain: ')
    expect(loadConfig(path)).toEqual({ ok: false, problem: `The config file at ${path} is not valid JSON.` })
  })

  it('refuses an invalid setting', () => {
    const result = loadConfig(fileContaining('{ "domain": "example.com" }'))
    expect(result).toHaveProperty('problem', expect.stringContaining('"domain"'))
  })
})
