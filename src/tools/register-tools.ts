import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { ConfigResult } from '../config/config-schema.js'
import { registerAddToCart } from './add-to-cart-tool.js'
import { registerClearCart } from './clear-cart-tool.js'
import { enabledToolNames, SAFE_SWITCHES, type ToolName } from './enabled-tool-names.js'
import { registerGetCartContent } from './get-cart-content-tool.js'
import { registerGetOrdersHistory } from './get-orders-history-tool.js'
import { registerGetProductDetails } from './get-product-details-tool.js'
import { guardFor, type Guard } from './guard.js'
import { registerRemoveFromCart } from './remove-from-cart-tool.js'
import { registerSearchProducts } from './search-products-tool.js'

type Environment = Readonly<Record<string, string | undefined>>
type Registrar = (server: McpServer, guard: Guard) => void

const REGISTRARS: Readonly<Record<ToolName, Registrar>> = {
  'search-products': registerSearchProducts,
  'get-product-details': registerGetProductDetails,
  'get-cart-content': registerGetCartContent,
  'add-to-cart': registerAddToCart,
  'remove-from-cart': registerRemoveFromCart,
  'clear-cart': registerClearCart,
  'get-orders-history': registerGetOrdersHistory,
}

/** Registers only the tools the config turns on. A tool that is off does not exist for the client. */
export function registerTools(server: McpServer, configResult: ConfigResult, environment: Environment): void {
  const guard = guardFor(configResult, environment)
  const switches = configResult.ok ? configResult.config : SAFE_SWITCHES
  for (const name of enabledToolNames(switches)) REGISTRARS[name](server, guard)
}
