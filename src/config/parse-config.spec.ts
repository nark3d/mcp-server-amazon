import { describe, expect, it } from 'vitest'
import { parseConfig } from './parse-config.js'

describe('parseConfig', () => {
  it('fills in the safe defaults when only the domain is given', () => {
    expect(parseConfig({ domain: 'amazon.co.uk' })).toEqual({
      ok: true,
      config: {
        domain: 'amazon.co.uk',
        ordering: { enabled: false },
        basket: { allowClear: false, allowGiftOptions: false, allowDeliveryAddresses: false },
        orders: { enabled: true, includeDeliveryAddress: false },
        pacing: { minGapSeconds: 3, maxPagesPerHour: 60 },
        diagnostics: { savePages: false },
      },
    })
  })

  it('keeps a switch that is turned on', () => {
    const result = parseConfig({ domain: 'amazon.de', basket: { allowClear: true } })
    expect(result).toMatchObject({ ok: true, config: { basket: { allowClear: true } } })
  })

  it.each([
    { name: 'no domain', input: {}, setting: 'domain' },
    { name: 'a domain that is not Amazon', input: { domain: 'example.com' }, setting: 'domain' },
    { name: 'a lookalike domain', input: { domain: 'amazon.co.uk.evil.com' }, setting: 'domain' },
    {
      name: 'an unknown key',
      input: { domain: 'amazon.co.uk', ordering: { enable: true } },
      setting: 'ordering.enable',
    },
    {
      name: 'a switch that is not true or false',
      input: { domain: 'amazon.co.uk', ordering: { enabled: 'yes' } },
      setting: 'ordering.enabled',
    },
    {
      name: 'a gap shorter than a second',
      input: { domain: 'amazon.co.uk', pacing: { minGapSeconds: 0 } },
      setting: 'pacing.minGapSeconds',
    },
    { name: 'an unknown top-level key', input: { domain: 'amazon.co.uk', orderin: {} }, setting: 'orderin' },
  ])('refuses $name and names the setting', ({ input, setting }) => {
    const result = parseConfig(input)
    expect(result).toMatchObject({ ok: false })
    expect(result).toHaveProperty('problem', expect.stringContaining(`"${setting}"`))
  })
})
