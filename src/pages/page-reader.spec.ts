import { describe, expect, it } from 'vitest'
import { DomainError } from '../domain/domain-error.js'
import { parsePage } from './html-scope.js'
import { PageReader } from './page-reader.js'
import { text } from './selector-match.js'

const page = parsePage('<h1 id="title">Test Kettle</h1><p class="row">a</p><p class="row">b</p>')
const title = { name: 'title', sources: [text('#productTitle'), text('#title')] }
const price = { name: 'price', sources: [text('.price')] }
const rows = { name: 'rows', selectors: ['.item', '.row'] }

describe('PageReader', () => {
  it('reads a value and records the fallback that matched', () => {
    const reader = new PageReader('product')
    expect(reader.value(page, title)).toBe('Test Kettle')
    expect(reader.done('x')).toEqual({ value: 'x', fallbacks: [{ field: 'title', selector: '#title' }] })
  })

  it('records nothing when the first selector matched', () => {
    const reader = new PageReader('product')
    reader.value(page, { name: 'title', sources: [text('#title')] })
    expect(reader.done('x').fallbacks).toEqual([])
  })

  it('records the same fallback once however often it is used', () => {
    const reader = new PageReader('product')
    reader.value(page, title)
    reader.value(page, title)
    expect(reader.done('x').fallbacks).toHaveLength(1)
  })

  it('gives undefined for a missing optional value', () => {
    expect(new PageReader('product').value(page, price)).toBeUndefined()
  })

  it('fails with page-changed, naming the page and the field, when a required value is missing', () => {
    const read = (): string => new PageReader('product').required(page, price)
    expect(read).toThrow(DomainError)
    expect(read).toThrow(expect.objectContaining({ code: 'page-changed' }))
    expect(read).toThrow(/product page.*price/)
  })

  it('reads elements and records the fallback', () => {
    const reader = new PageReader('basket')
    expect(reader.elements(page, rows)).toHaveLength(2)
    expect(reader.done(0).fallbacks).toEqual([{ field: 'rows', selector: '.row' }])
  })

  it('gives no elements when nothing matches', () => {
    expect(new PageReader('basket').elements(page, { name: 'rows', selectors: ['.gone'] })).toEqual([])
  })
})
