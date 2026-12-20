import { describe, expect, it } from 'vitest'
import { amazonOrigin } from './amazon-origin.js'

describe('amazonOrigin', () => {
  it('is the www site of the configured marketplace', () => {
    expect(amazonOrigin('amazon.co.uk', {})).toBe('https://www.amazon.co.uk')
  })

  it('is the test site when a test has set one', () => {
    const environment = { MCP_AMAZON_TEST_ORIGIN: 'http://127.0.0.1:4010' }
    expect(amazonOrigin('amazon.co.uk', environment)).toBe('http://127.0.0.1:4010')
  })
})
