import { describe, expect, it } from 'vitest'
import { parseConfig } from '../config/parse-config.js'
import type { Config } from '../config/config-schema.js'
import { enabledToolNames } from './enabled-tool-names.js'

const SAFE_TOOLS = [
  'search-products',
  'get-product-details',
  'get-cart-content',
  'add-to-cart',
  'remove-from-cart',
  'get-orders-history',
]

function configWith(overrides: object): Config {
  const result = parseConfig({ domain: 'amazon.co.uk', ...overrides })
  if (!result.ok) throw new Error(result.problem)
  return result.config
}

describe('enabledToolNames', () => {
  it('lists the safe tools for a default config', () => {
    expect(enabledToolNames(configWith({}))).toEqual(SAFE_TOOLS)
  })

  it('adds clear-cart when the config allows it', () => {
    expect(enabledToolNames(configWith({ basket: { allowClear: true } }))).toContain('clear-cart')
  })

  it('adds the gift tools and the checkout window when the config allows gift options', () => {
    const names = enabledToolNames(configWith({ basket: { allowGiftOptions: true } }))
    expect(names).toEqual(expect.arrayContaining(['mark-as-gift', 'set-gift-options', 'get-gift-options', 'open-checkout-window']))
  })

  it('adds the delivery address tools when the config allows them', () => {
    const names = enabledToolNames(configWith({ basket: { allowDeliveryAddresses: true } }))
    expect(names).toEqual(expect.arrayContaining(['get-delivery-addresses', 'set-delivery-address']))
    expect(names).not.toContain('set-gift-options')
  })

  it('drops the order history when the config turns it off', () => {
    expect(enabledToolNames(configWith({ orders: { enabled: false } }))).not.toContain('get-orders-history')
  })

  it('never lists a purchase tool, even with ordering switched on', () => {
    expect(enabledToolNames(configWith({ ordering: { enabled: true } }))).not.toContain('perform-purchase')
  })
})
