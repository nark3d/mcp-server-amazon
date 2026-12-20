import { describe, expect, it } from 'vitest'
import { parseConfig } from '../config/parse-config.js'
import { guardFor } from './guard.js'
import { ToolError } from './tool-error.js'
import { textResult } from './tool-result.js'

const configured = parseConfig({ domain: 'amazon.co.uk' })
const notConfigured = { ok: false, problem: 'There is no config file.' } as const

describe('guardFor', () => {
  it('runs the tool against the configured marketplace', async () => {
    const tool = guardFor(configured, {})((_: unknown, site) => Promise.resolve(textResult(site.origin)))
    expect(await tool({})).toEqual(textResult('https://www.amazon.co.uk'))
  })

  it('answers with an MCP error and never runs the tool when there is no valid config', async () => {
    let ran = false
    const tool = guardFor(notConfigured, {})(() => {
      ran = true
      return Promise.resolve(textResult('ran'))
    })
    expect(await tool({})).toEqual({
      content: [{ type: 'text', text: '[not-configured] There is no config file.' }],
      isError: true,
    })
    expect(ran).toBe(false)
  })

  it('turns a thrown error into an MCP error', async () => {
    const tool = guardFor(configured, {})(() => Promise.reject(new Error('the page did not load')))
    expect(await tool({})).toEqual({
      content: [{ type: 'text', text: '[failed] the page did not load' }],
      isError: true,
    })
  })

  it('keeps the code of an error that has one', async () => {
    const tool = guardFor(configured, {})(() => Promise.reject(new ToolError('signed-out', 'Run the login command.')))
    expect(await tool({})).toEqual({
      content: [{ type: 'text', text: '[signed-out] Run the login command.' }],
      isError: true,
    })
  })
})
