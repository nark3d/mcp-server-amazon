import type { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { z } from 'zod'
import { callTool, connectToBuiltServer } from './smoke-client.js'

const SEARCH_TERM = 'usb c cable'
const QUANTITIES = [1, 2]

const productsSchema = z.array(z.object({ asin: z.string(), isSponsored: z.boolean(), price: z.unknown() }))

async function refusePurchaseTool(client: Client): Promise<void> {
  const { tools } = await client.listTools()
  const names = tools.map(tool => tool.name)
  console.log(`> tools: ${names.join(', ')}`)
  if (names.includes('perform-purchase')) throw new Error('A purchase tool is registered. It must not be.')
}

async function twoProductsToAdd(client: Client): Promise<string[]> {
  const products = productsSchema.parse(JSON.parse(await callTool(client, 'search-products', { searchTerm: SEARCH_TERM })))
  const priced = products.filter(product => !product.isSponsored && typeof product.price === 'object')
  if (priced.length < QUANTITIES.length) throw new Error('The search did not return two priced products.')
  return priced.slice(0, QUANTITIES.length).map(product => product.asin)
}

async function removeAll(client: Client, asins: readonly string[]): Promise<void> {
  for (const asin of asins) await callTool(client, 'remove-from-cart', { asin }).catch(() => undefined)
}

async function addReadAndRemove(client: Client, added: string[]): Promise<void> {
  const asins = await twoProductsToAdd(client)
  for (const [index, asin] of asins.entries()) {
    await callTool(client, 'add-to-cart', { asin, quantity: QUANTITIES[index] })
    added.push(asin)
  }
  await callTool(client, 'get-cart-content', {})
  await callTool(client, 'remove-from-cart', { asin: added.shift() })
}

const client = await connectToBuiltServer()
const added: string[] = []
try {
  await refusePurchaseTool(client)
  await addReadAndRemove(client, added)
  console.log('\nThe live smoke test passed. Removing what it added.')
} finally {
  await removeAll(client, added)
  await client.close()
}
