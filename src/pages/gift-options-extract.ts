import type { GiftOptions } from '../domain/gift-options.js'
import type { Currency } from '../domain/money.js'
import { cleanText } from './clean-text.js'
import { GIFT_ITEM_VARIANT, GIFT_MESSAGE, giftItems, giftItemTitle, IS_GIFT_BOX } from './gift-options-selectors.js'
import { wrapOf } from './gift-wrap-extract.js'
import { parsePage, type Elements } from './html-scope.js'
import { pageChanged } from './page-changed.js'
import { PageReader, type Extracted } from './page-reader.js'

function textOrNull(found: Elements): string | null {
  const text = cleanText(found.first().text())
  return text === '' ? null : text
}

function messageOf(item: Elements, isGift: boolean): string | null {
  return isGift ? textOrNull(item.find(GIFT_MESSAGE)) : null
}

type ToOptions = (item: Elements, index: number) => GiftOptions

function optionsReader(reader: PageReader, currency: Currency | undefined): ToOptions {
  return (item, index) => readOptions({ reader, item, index, currency })
}

interface Reading {
  readonly reader: PageReader
  readonly item: Elements
  readonly index: number
  readonly currency: Currency | undefined
}

function readOptions({ reader, item, index, currency }: Reading): GiftOptions {
  const isGift = item.find(IS_GIFT_BOX).first().attr('checked') !== undefined
  return {
    index,
    title: reader.required(item, giftItemTitle),
    variant: textOrNull(item.find(GIFT_ITEM_VARIANT)),
    isGift,
    message: messageOf(item, isGift),
    wrap: wrapOf(item, currency),
  }
}

export function extractGiftOptions(html: string, currency?: Currency): Extracted<GiftOptions[]> {
  const reader = new PageReader('gift options')
  const items = reader.elements(parsePage(html), giftItems)
  if (items.length === 0) throw pageChanged('gift options', giftItems.name)
  return reader.done(items.map(optionsReader(reader, currency)))
}
