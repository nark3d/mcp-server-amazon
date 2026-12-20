import { variantsFrom, type Variant } from '../domain/variant.js'
import { cleanText } from './clean-text.js'
import type { Elements } from './html-scope.js'
import type { PageReader } from './page-reader.js'
import { productVariants, VARIANT_ID_PREFIX } from './product-selectors.js'

function nameFromId(value: Elements): string {
  return `${String(value.attr('id')).replace(VARIANT_ID_PREFIX, '').replaceAll('_', ' ')}:`
}

function labelOf(value: Elements): string {
  const label = cleanText(value.prev().text())
  return label === '' ? nameFromId(value) : label
}

export function variantsOf(reader: PageReader, page: Elements): Variant[] {
  const lines = reader.elements(page, productVariants).map(value => `${labelOf(value)} ${cleanText(value.text())}`)
  return variantsFrom(lines)
}
