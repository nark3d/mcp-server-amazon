import type { GiftWrap } from '../domain/gift-options.js'
import { parseMoney, type Currency } from '../domain/money.js'
import { cleanText } from './clean-text.js'
import { GIFT_WRAP_BOX } from './gift-options-selectors.js'
import type { Elements } from './html-scope.js'

const PRICE_AT_THE_END = /\s*[–-]\s*(\S+)$/

function isTicked(box: Elements): boolean {
  return box.attr('checked') !== undefined
}

function labelled(box: Elements, currency: Currency | undefined): GiftWrap {
  const label = cleanText(box.closest('label').text())
  const price = parseMoney(PRICE_AT_THE_END.exec(label)?.[1] ?? '', currency)
  return { available: true, chosen: isTicked(box), label: label.replace(PRICE_AT_THE_END, ''), price }
}

export function wrapOf(item: Elements, currency: Currency | undefined): GiftWrap {
  const box = item.find(GIFT_WRAP_BOX).first()
  return box.length === 0 ? { available: false } : labelled(box, currency)
}
