import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { addItem, type Addition, type Wanted } from '../basket/add-item.js'
import { asinSchema } from '../domain/asin.js'
import { quantitySchema } from '../domain/quantity.js'
import { ADDS_TO_THE_BASKET } from './annotations.js'
import type { Guard } from './guard.js'
import { textResult } from './tool-result.js'

const description =
  'Add a product to the Amazon basket by its ASIN. The quantity is how many more to add, from 1 to 10. ' +
  'The reply gives the quantity the basket holds afterwards. ' +
  'Always ask the user to confirm before running this tool.'

function fewerNote({ asked, added }: Addition): string {
  return added < asked ? ` Fewer were added than asked for: ${String(asked)} asked, ${String(added)} added.` : ''
}

function describeAddition(addition: Addition): string {
  const { asin, added, basketQuantity } = addition
  return `Added ${String(added)} of ${asin}. The basket quantity is ${String(basketQuantity)}.${fewerNote(addition)}`
}

export function registerAddToCart(server: McpServer, guard: Guard): void {
  const run = guard(async (wanted: Wanted, site) => {
    const addition = await site.browser.use(tab => addItem(tab, site, wanted))
    return textResult(describeAddition(addition))
  })
  server.registerTool('add-to-cart', { title: 'Add to the basket', description, annotations: ADDS_TO_THE_BASKET, inputSchema: { asin: asinSchema, quantity: quantitySchema } }, run)
}
