import type { Config } from '../config/config-schema.js'

export type ToolSwitches = Pick<Config, 'basket' | 'orders'>

type Switch = (switches: ToolSwitches) => boolean

const always: Switch = () => true
const whenClearIsAllowed: Switch = switches => switches.basket.allowClear
const whenGiftOptionsAreAllowed: Switch = switches => switches.basket.allowGiftOptions
const whenDeliveryAddressesAreAllowed: Switch = switches => switches.basket.allowDeliveryAddresses
const whenOrdersAreOn: Switch = switches => switches.orders.enabled

const TOOL_SWITCHES = [
  ['search-products', always],
  ['get-product-details', always],
  ['get-cart-content', always],
  ['add-to-cart', always],
  ['remove-from-cart', always],
  ['clear-cart', whenClearIsAllowed],
  ['mark-as-gift', whenGiftOptionsAreAllowed],
  ['set-gift-options', whenGiftOptionsAreAllowed],
  ['get-gift-options', whenGiftOptionsAreAllowed],
  ['open-checkout-window', whenGiftOptionsAreAllowed],
  ['get-delivery-addresses', whenDeliveryAddressesAreAllowed],
  ['set-delivery-address', whenDeliveryAddressesAreAllowed],
  ['get-orders-history', whenOrdersAreOn],
] as const satisfies readonly (readonly [string, Switch])[]

export type ToolName = (typeof TOOL_SWITCHES)[number][0]

export const SAFE_SWITCHES: ToolSwitches = {
  basket: { allowClear: false, allowGiftOptions: false, allowDeliveryAddresses: false },
  orders: { enabled: true, includeDeliveryAddress: false },
}

export function enabledToolNames(switches: ToolSwitches): ToolName[] {
  return TOOL_SWITCHES.filter(([, isOn]) => isOn(switches)).map(([name]) => name)
}
