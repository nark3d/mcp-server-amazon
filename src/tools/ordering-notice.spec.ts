import { describe, expect, it } from 'vitest'
import { parseConfig } from '../config/parse-config.js'
import { orderingNotice } from './ordering-notice.js'

describe('orderingNotice', () => {
  it('says ordering is not built when the config switches it on', () => {
    const config = parseConfig({ domain: 'amazon.co.uk', ordering: { enabled: true } })
    expect(orderingNotice(config)).toContain('ordering is enabled in the config but is not built')
  })

  it('says nothing when ordering is off', () => {
    expect(orderingNotice(parseConfig({ domain: 'amazon.co.uk' }))).toBeUndefined()
  })

  it('says nothing when there is no valid config', () => {
    expect(orderingNotice({ ok: false, problem: 'missing' })).toBeUndefined()
  })
})
