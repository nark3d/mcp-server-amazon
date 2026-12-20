import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { basketUrl } from '../basket/read-basket.js'
import { markGift, type GiftOutcome } from '../basket/mark-gift.js'
import { asinArgument, parseAsin } from '../domain/asin.js'
import { CHANGES_THE_BASKET } from './annotations.js'
import type { Guard } from './guard.js'
import type { Site } from './site.js'
import { textResult } from './tool-result.js'

const description =
  'Tick or untick "This will be a gift" for one item in the Amazon basket. ' +
  'It does not set a gift message or gift wrap. Always ask the user to confirm before running this tool.'

const inputSchema = {
  asin: asinArgument,
  isGift: z.boolean().describe('true to tick "This will be a gift", false to untick it.'),
}

function describeOutcome({ asin, isGift, changed }: GiftOutcome, site: Site): string {
  const state = isGift ? 'marked as a gift' : 'not marked as a gift'
  const lead = changed ? `${asin} is now ${state}.` : `${asin} was already ${state}. Nothing was changed.`
  return `${lead} The tick shows under the item on the basket page: ${basketUrl(site.marketplace.origin)}`
}

export function registerMarkAsGift(server: McpServer, guard: Guard): void {
  const run = guard(async ({ asin, isGift }: { asin: unknown; isGift: boolean }, site) => {
    const wanted = { asin: parseAsin(asin), isGift }
    const outcome = await site.browser.use(tab => markGift(tab, site, wanted))
    return textResult(describeOutcome(outcome, site))
  })
  const about = { title: 'Mark as a gift', description, annotations: CHANGES_THE_BASKET, inputSchema }
  server.registerTool('mark-as-gift', about, run)
}
