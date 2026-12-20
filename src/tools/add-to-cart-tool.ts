import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { addItem, type Addition } from '../basket/add-item.js'
import { asinArgument, parseAsin } from '../domain/asin.js'
import { parseQuantity, quantityArgument } from '../domain/quantity.js'
import { ADDS_TO_THE_BASKET } from './annotations.js'
import type { Guard } from './guard.js'
import { textResult } from './tool-result.js'

const description =
  'Add a product to the Amazon basket by its ASIN. The quantity is how many more to add, from 1 to 10. ' +
  'The reply gives the quantity the basket holds afterwards. ' +
  'Always ask the user to confirm before running this tool.'

const inputSchema = { asin: asinArgument, quantity: quantityArgument }

interface Asked {
  readonly asin: string
  readonly quantity: number
}

function fewerNote({ asked, added }: Addition): string {
  return added < asked ? ` Fewer were added than asked for: ${String(asked)} asked, ${String(added)} added.` : ''
}

function describeAddition(addition: Addition): string {
  const { asin, added, basketQuantity } = addition
  return `Added ${String(added)} of ${asin}. The basket quantity is ${String(basketQuantity)}.${fewerNote(addition)}`
}

export function registerAddToCart(server: McpServer, guard: Guard): void {
  const run = guard(async ({ asin, quantity }: Asked, site) => {
    const wanted = { asin: parseAsin(asin), quantity: parseQuantity(quantity) }
    const addition = await site.browser.use(tab => addItem(tab, site, wanted))
    return textResult(describeAddition(addition))
  })
  server.registerTool('add-to-cart', { title: 'Add to the basket', description, annotations: ADDS_TO_THE_BASKET, inputSchema }, run)
}
