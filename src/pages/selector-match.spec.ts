import { describe, expect, it } from 'vitest'
import { parsePage } from './html-scope.js'
import { attribute, matchElements, matchValue, SELF, text } from './selector-match.js'

const page = parsePage(`
  <div id="new-title">  Test
     Kettle </div>
  <div id="empty-title">   </div>
  <input id="price" value="24.99">
  <ul><li class="row" data-asin="B0TESTAAA1">one</li><li class="row" data-asin="B0TESTAAA3">two</li></ul>
`)

describe('matchValue', () => {
  it('returns the text of the first selector, with white space tidied', () => {
    expect(matchValue(page, [text('#new-title'), text('#old-title')])).toEqual({
      value: 'Test Kettle',
      selector: '#new-title',
      isFallback: false,
    })
  })

  it('moves on to the next selector and says it was a fallback', () => {
    expect(matchValue(page, [text('#old-title'), text('#new-title')])).toEqual({
      value: 'Test Kettle',
      selector: '#new-title',
      isFallback: true,
    })
  })

  it('treats an element with no text as no match', () => {
    expect(matchValue(page, [text('#empty-title'), text('#new-title')])?.selector).toBe('#new-title')
  })

  it('reads an attribute and names it in the selector', () => {
    expect(matchValue(page, [attribute('#price', 'value')])).toEqual({
      value: '24.99',
      selector: '#price@value',
      isFallback: false,
    })
  })

  it('reads an attribute of the element it was given', () => {
    const row = page.find('.row').first()
    expect(matchValue(row, [attribute(SELF, 'data-asin')])).toEqual({
      value: 'B0TESTAAA1',
      selector: '@data-asin',
      isFallback: false,
    })
  })

  it('uses only the first element a selector finds', () => {
    expect(matchValue(page, [text('.row')])?.value).toBe('one')
  })

  it('is undefined when nothing matches', () => {
    expect(matchValue(page, [text('#gone'), attribute('#price', 'gone')])).toBeUndefined()
  })
})

describe('matchElements', () => {
  it('returns every element of the first selector that finds any', () => {
    const match = matchElements(page, ['.gone', '.row', 'li'])
    expect(match?.elements.map(element => element.attr('data-asin'))).toEqual(['B0TESTAAA1', 'B0TESTAAA3'])
    expect(match).toMatchObject({ selector: '.row', isFallback: true })
  })

  it('is undefined when no selector finds anything', () => {
    expect(matchElements(page, ['.gone'])).toBeUndefined()
  })
})
