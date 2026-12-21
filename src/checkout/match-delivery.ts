import type { BasketItem } from '../domain/basket.js'
import type { DeliveryLine, SavedAddress } from '../domain/delivery.js'
import { ToolError } from '../tools/tool-error.js'

function plain(text: string | null): string {
  return (text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
}

function isFor(line: DeliveryLine, item: BasketItem): boolean {
  return plain(line.title) === plain(item.title)
}

export function hasLineFor(lines: readonly DeliveryLine[], item: BasketItem): boolean {
  return lines.filter(line => isFor(line, item)).length === 1
}

function noLine(item: BasketItem, count: number): ToolError {
  const reason = count === 0 ? 'has no item with that title' : 'has more than one line it could be'
  return new ToolError('delivery-item-not-found', `The delivery addresses page ${reason}: ${item.asin}.`)
}

export function lineFor(lines: readonly DeliveryLine[], item: BasketItem): DeliveryLine {
  const found = lines.filter(line => isFor(line, item))
  const only = found.at(0)
  if (found.length !== 1 || only === undefined) throw noLine(item, found.length)
  return only
}

function fits(address: SavedAddress, wanted: string): boolean {
  const text = plain(address.text)
  return plain(wanted)
    .split(' ')
    .every(word => text.includes(word))
}

function notFound(line: DeliveryLine, wanted: string, count: number): ToolError {
  const reason = count === 0 ? 'No saved address has' : 'More than one saved address has'
  const saved = line.saved.map(address => address.text).join(' | ')
  return new ToolError('address-not-found', `${reason} the words "${wanted}". The address book holds: ${saved}`)
}

export function savedAddressFor(line: DeliveryLine, wanted: string): SavedAddress {
  const found = line.saved.filter(address => fits(address, wanted))
  const only = found.at(0)
  if (found.length !== 1 || only === undefined) throw notFound(line, wanted, found.length)
  return only
}
