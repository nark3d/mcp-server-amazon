import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { asinArgument, parseAsin } from '../domain/asin.js'
import { productLink } from '../domain/search-result.js'
import { logged } from '../pages/logged.js'
import { extractProduct } from '../pages/product-extract.js'
import { productTitle } from '../pages/product-selectors.js'
import { READS_AMAZON } from './annotations.js'
import type { Guard } from './guard.js'
import { jsonResult } from './tool-result.js'

const TITLE_READY = productTitle.sources.map(source => source.css).join(', ')

const description =
  'Get the details of one product by its ASIN. ' +
  'Always give the product link when a product is mentioned in the response.'

export function registerGetProductDetails(server: McpServer, guard: Guard): void {
  const run = guard(async (asked: { asin: string }, site) => {
    const asin = parseAsin(asked.asin)
    const link = productLink(site.marketplace.origin, asin)
    const html = await site.browser.read(productLink(site.origin, asin), TITLE_READY)
    return jsonResult({ ...logged(extractProduct(html, asin, { currency: site.marketplace.currency, today: new Date() })), link })
  })
  server.registerTool('get-product-details', { title: 'Product details', description, annotations: READS_AMAZON, inputSchema: { asin: asinArgument } }, run)
}
