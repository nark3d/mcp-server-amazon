import type { DeliveryLine, SavedAddress } from '../domain/delivery.js'
import { cleanText } from './clean-text.js'
import { addressChoiceOf, deliveryLines, deliveryLineTitle, lineIdOf } from './delivery-addresses-selectors.js'
import { eachElement, parsePage, type Elements } from './html-scope.js'
import { pageChanged } from './page-changed.js'
import { PageReader, type Extracted } from './page-reader.js'

const PAGE = 'delivery addresses'

function savedAddress(option: Elements): SavedAddress {
  return { id: option.attr('value') ?? '', text: cleanText(option.text()) }
}

function chosenIn(choice: Elements): string | null {
  const chosen = choice.find('option[selected]').filter('[value!=""]').first()
  return chosen.length === 0 ? null : cleanText(chosen.text())
}

function savedIn(choice: Elements): SavedAddress[] {
  return eachElement(choice.find('option'))
    .map(savedAddress)
    .filter(address => address.id !== '')
}

function lineReader(reader: PageReader, root: Elements): (title: Elements) => DeliveryLine {
  return title => {
    const lineId = lineIdOf(title.attr('id') ?? '')
    const choice = root.find(addressChoiceOf(lineId)).first()
    if (choice.length === 0) throw pageChanged(PAGE, 'address choice')
    return { lineId, title: reader.required(title, deliveryLineTitle), address: chosenIn(choice), saved: savedIn(choice) }
  }
}

export function extractDeliveryLines(html: string): Extracted<DeliveryLine[]> {
  const reader = new PageReader(PAGE)
  const root = parsePage(html)
  const titles = reader.elements(root, deliveryLines)
  if (titles.length === 0) throw pageChanged(PAGE, deliveryLines.name)
  return reader.done(titles.map(lineReader(reader, root)))
}
