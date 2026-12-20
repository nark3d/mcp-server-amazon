import { describe, expect, it } from 'vitest'
import { identifiedUserAgent } from './user-agent.js'

describe('identifiedUserAgent', () => {
  it("adds the tool's name to the end of the browser's own user agent", () => {
    const real = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36'
    expect(identifiedUserAgent(real)).toBe(`${real} Agent/mcp-server-amazon`)
  })
})
