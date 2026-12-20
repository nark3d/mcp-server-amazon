import type { Config } from '../config/config-schema.js'

export type ToolSwitches = Pick<Config, 'basket' | 'orders'>

type Switch = (switches: ToolSwitches) => boolean

const always: Switch = () => true
const whenClearIsAllowed: Switch = switches => switches.basket.allowClear
const whenOrdersAreOn: Switch = switches => switches.orders.enabled

// There is no purchase tool in this table on purpose. See docs/adr/0001.
const TOOL_SWITCHES = [
  ['search-products', always],
  ['get-product-details', always],
  ['get-cart-content', always],
  ['add-to-cart', always],
  ['remove-from-cart', always],
  ['clear-cart', whenClearIsAllowed],
  ['get-orders-history', whenOrdersAreOn],
] as const satisfies readonly (readonly [string, Switch])[]

export type ToolName = (typeof TOOL_SWITCHES)[number][0]

/** What is registered when there is no valid config to read the switches from. */
export const SAFE_SWITCHES: ToolSwitches = {
  basket: { allowClear: false },
  orders: { enabled: true, includeDeliveryAddress: false },
}

/** The tools the switches turn on, in the order they are listed to a client. */
export function enabledToolNames(switches: ToolSwitches): ToolName[] {
  return TOOL_SWITCHES.filter(([, isOn]) => isOn(switches)).map(([name]) => name)
}
