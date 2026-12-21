import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { showCheckout } from '../checkout/show-checkout.js'
import { SHOWS_A_WINDOW } from './annotations.js'
import type { Guard } from './guard.js'
import { textResult } from './tool-result.js'

const description =
  'Open a browser window on this computer at the checkout that holds the gift options, for the account holder to pay from. ' +
  'Amazon keeps a gift message only in the checkout it was saved in, and no other browser can open that checkout. ' +
  'The server types and clicks nothing in the window and never pays: the account holder does. ' +
  'If Amazon asks for the password there, the account holder types it. ' +
  'The other tools wait while the window is open. Set every gift option first, then call this.'

function opened(link: string): string {
  return (
    `A window is open on this computer at the checkout that holds the gift options: ${link} ` +
    'The account holder checks the messages and pays in that window. The server types and clicks nothing there. ' +
    'The other tools wait until the window is closed.'
  )
}

export function registerOpenCheckoutWindow(server: McpServer, guard: Guard): void {
  const run = guard(async (_: unknown, site) => textResult(opened(await showCheckout(site))))
  const about = { title: 'Open the checkout to pay from', description, annotations: SHOWS_A_WINDOW }
  server.registerTool('open-checkout-window', about, run)
}
