import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { registerAddToCart } from './add-to-cart-tool.js'
import { registerClearCart } from './clear-cart-tool.js'
import { enabledToolNames, SAFE_SWITCHES, type ToolName } from './enabled-tool-names.js'
import { registerGetDeliveryAddresses } from './get-delivery-addresses-tool.js'
import { registerGetCartContent } from './get-cart-content-tool.js'
import { registerGetGiftOptions } from './get-gift-options-tool.js'
import { registerGetOrdersHistory } from './get-orders-history-tool.js'
import { registerGetProductDetails } from './get-product-details-tool.js'
import { guardFor, type Guard } from './guard.js'
import { registerMarkAsGift } from './mark-as-gift-tool.js'
import { registerOpenCheckoutWindow } from './open-checkout-window-tool.js'
import { registerRemoveFromCart } from './remove-from-cart-tool.js'
import { registerSearchProducts } from './search-products-tool.js'
import { registerSetDeliveryAddress } from './set-delivery-address-tool.js'
import { registerSetGiftOptions } from './set-gift-options-tool.js'
import type { SiteResult } from './site.js'

type Registrar = (server: McpServer, guard: Guard) => void

const REGISTRARS: Readonly<Record<ToolName, Registrar>> = {
  'search-products': registerSearchProducts,
  'get-product-details': registerGetProductDetails,
  'get-cart-content': registerGetCartContent,
  'add-to-cart': registerAddToCart,
  'remove-from-cart': registerRemoveFromCart,
  'clear-cart': registerClearCart,
  'mark-as-gift': registerMarkAsGift,
  'set-gift-options': registerSetGiftOptions,
  'get-gift-options': registerGetGiftOptions,
  'open-checkout-window': registerOpenCheckoutWindow,
  'get-delivery-addresses': registerGetDeliveryAddresses,
  'set-delivery-address': registerSetDeliveryAddress,
  'get-orders-history': registerGetOrdersHistory,
}

export function registerTools(server: McpServer, siteResult: SiteResult): void {
  const guard = guardFor(siteResult)
  const switches = siteResult.ok ? siteResult.site.config : SAFE_SWITCHES
  for (const name of enabledToolNames(switches)) REGISTRARS[name](server, guard)
}
