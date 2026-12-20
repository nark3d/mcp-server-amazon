import type { DeliveryDetails } from '../domain/order.js'
import type { Elements } from './html-scope.js'
import { deliveryDetails, deliveryName } from './orders-selectors.js'
import type { PageReader } from './page-reader.js'

function tidy(line: string): string {
  return line.replace(/\s+/g, ' ').trim()
}

/** The address lines without the name, joined with commas. The page is not changed: a copy is. */
function addressIn(popover: Elements): string | null {
  const copy = popover.clone()
  copy.find('h5').remove()
  copy.find('br').replaceWith('\n')
  copy.find('.a-row').append('\n')
  const lines = copy.text().split('\n').map(tidy)
  return lines.filter(line => line !== '').join(', ') || null
}

function addressOf(popovers: Elements[]): string | null {
  return popovers.length === 0 ? null : addressIn(popovers[0])
}

/** Personal data. Called only when the account holder has switched delivery details on. */
export function extractDelivery(reader: PageReader, card: Elements): DeliveryDetails {
  return {
    name: reader.value(card, deliveryName) ?? null,
    address: addressOf(reader.elements(card, deliveryDetails)),
  }
}
