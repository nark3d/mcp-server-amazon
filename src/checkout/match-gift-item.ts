import type { BasketItem } from '../domain/basket.js'
import type { GiftOptions } from '../domain/gift-options.js'
import { ToolError } from '../tools/tool-error.js'

function plain(text: string | null): string {
  return (text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
}

function variantLines(item: BasketItem): string[] {
  return item.variants.map(variant => plain(`${variant.name}: ${variant.value}`))
}

function hasTheSameVariant(options: GiftOptions, item: BasketItem): boolean {
  return options.variant === null || variantLines(item).includes(plain(options.variant))
}

function notFound(item: BasketItem, count: number): ToolError {
  const reason = count === 0 ? 'has no item with that title' : 'has more than one item it could be'
  return new ToolError('gift-item-not-found', `The gift options page ${reason}: ${item.asin}.`)
}

function candidatesFor(page: readonly GiftOptions[], item: BasketItem): GiftOptions[] {
  const sameTitle = page.filter(options => plain(options.title) === plain(item.title))
  return sameTitle.length > 1 ? sameTitle.filter(options => hasTheSameVariant(options, item)) : sameTitle
}

export function hasGiftOptionsFor(page: readonly GiftOptions[], item: BasketItem): boolean {
  return candidatesFor(page, item).length === 1
}

export function giftOptionsFor(page: readonly GiftOptions[], item: BasketItem): GiftOptions {
  const candidates = candidatesFor(page, item)
  const only = candidates.at(0)
  if (candidates.length !== 1 || only === undefined) throw notFound(item, candidates.length)
  return only
}
