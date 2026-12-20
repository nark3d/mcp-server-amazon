import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { serverVersion } from './server-version.js'

describe('serverVersion', () => {
  it('is the version in package.json', () => {
    const packageJson = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }
    expect(serverVersion()).toBe(packageJson.version)
  })
})
