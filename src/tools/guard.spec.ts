import { describe, expect, it } from 'vitest'
import { DomainError } from '../domain/domain-error.js'
import { guardFor } from './guard.js'
import type { Site, SiteResult } from './site.js'
import { ToolError } from './tool-error.js'
import { textResult } from './tool-result.js'

const configured: SiteResult = { ok: true, site: { origin: 'https://www.amazon.co.uk' } as Site }
const notConfigured: SiteResult = { ok: false, problem: 'There is no config file.' }

function errorWith(text: string): object {
  return { content: [{ type: 'text', text }], isError: true }
}

describe('guardFor', () => {
  it('runs the tool against the configured site', async () => {
    const tool = guardFor(configured)((_: unknown, site) => Promise.resolve(textResult(site.origin)))
    expect(await tool({})).toEqual(textResult('https://www.amazon.co.uk'))
  })

  it('answers with an MCP error and never runs the tool when there is no valid config', async () => {
    let ran = false
    const tool = guardFor(notConfigured)(() => {
      ran = true
      return Promise.resolve(textResult('ran'))
    })
    expect(await tool({})).toEqual(errorWith('[not-configured] There is no config file.'))
    expect(ran).toBe(false)
  })

  it.each([
    {
      error: new Error('text lifted from the page'),
      text: '[failed] Something went wrong that the server did not expect. The detail is in the server log.',
    },
    { error: new ToolError('not-in-basket', 'It is not there.'), text: '[not-in-basket] It is not there.' },
    { error: new DomainError('page-changed', 'No title.'), text: '[page-changed] No title.' },
  ])('turns a thrown error into "$text"', async ({ error, text }) => {
    const tool = guardFor(configured)(() => Promise.reject(error))
    expect(await tool({})).toEqual(errorWith(text))
  })
})
