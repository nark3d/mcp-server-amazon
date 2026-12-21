import { describe, expect, it } from 'vitest'
import type { BasketItem } from '../domain/basket.js'
import type { DeliveryLine } from '../domain/delivery.js'
import { hasLineFor, lineFor, savedAddressFor } from './match-delivery.js'

const saved = [
  { id: 'HOME', text: 'Sam Sender 1 Home Lane, Hometown, HT1 1AA' },
  { id: 'AWAY', text: 'Robin Receiver 2 Away Road, Awaytown, AW2 2BB' },
]
const kettle: DeliveryLine = { lineId: 'one', title: 'A  Kettle', address: saved[0]?.text ?? null, saved }
const book: DeliveryLine = { lineId: 'two', title: 'A book', address: saved[0]?.text ?? null, saved }
const item = (title: string): BasketItem => ({ asin: 'B0TESTAAA1', title }) as BasketItem

describe('lineFor', () => {
  it('finds the line with the same title, whatever the spacing and case', () => {
    expect(lineFor([kettle, book], item('a kettle')).lineId).toBe('one')
    expect(hasLineFor([kettle, book], item('a kettle'))).toBe(true)
  })

  it('fails when no line has that title', () => {
    expect(() => lineFor([book], item('a kettle'))).toThrow(/has no item with that title: B0TESTAAA1/)
    expect(hasLineFor([book], item('a kettle'))).toBe(false)
  })

  it('fails when two lines have that title', () => {
    expect(() => lineFor([kettle, kettle], item('a kettle'))).toThrow(/more than one line/)
  })
})

describe('savedAddressFor', () => {
  it('finds the one saved address that has every word asked for', () => {
    expect(savedAddressFor(kettle, 'robin  aw2 2bb').id).toBe('AWAY')
  })

  it('fails and lists the address book when no address has the words', () => {
    expect(() => savedAddressFor(kettle, 'Nobody Known')).toThrow(/No saved address has the words "Nobody Known".*Sam Sender.*Robin Receiver/)
  })

  it('fails when the words fit more than one address', () => {
    expect(() => savedAddressFor(kettle, 'town')).toThrow(/More than one saved address/)
  })
})
