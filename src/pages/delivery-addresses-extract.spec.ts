import { describe, expect, it } from 'vitest'
import { extractDeliveryLines } from './delivery-addresses-extract.js'

const HOME = '<span class="a-text-bold"><span>Sam Sender</span></span> <span>1 Home Lane, Hometown, HT1 1AA</span>'
const AWAY = '<span class="a-text-bold"><span>Robin Receiver</span></span> <span>2 Away Road, Awaytown, AW2 2BB</span>'

function line(id: string, title: string, chosen: string): string {
  const mark = (address: string): string => (address === chosen ? ' selected=""' : '')
  return `<span id="item-block-product-title-${id}"><span class="a-truncate"><span class="a-truncate-full a-offscreen">${title}</span>
    <span class="a-truncate-cut">${title.slice(0, 4)}</span></span></span>
    <div id="line-item-parent-view-${id}"><select name="line-item-address">
    <option class="a-prompt" value="">Sam Sender, 1 Home Lane</option>
    <option value="HOME"${mark('HOME')}> ${HOME} </option><option value="AWAY"${mark('AWAY')}> ${AWAY} </option></select></div>`
}

const PAGE = `<html><body>${line('bGluZTE=', 'A kettle', 'HOME')}${line('bGluZTI=', 'A book', 'AWAY')}</body></html>`

describe('extractDeliveryLines', () => {
  it('reads each line with its id, title and the address chosen for it', () => {
    const lines = extractDeliveryLines(PAGE).value
    expect(lines.map(({ lineId, title, address }) => ({ lineId, title, address }))).toEqual([
      { lineId: 'bGluZTE=', title: 'A kettle', address: 'Sam Sender 1 Home Lane, Hometown, HT1 1AA' },
      { lineId: 'bGluZTI=', title: 'A book', address: 'Robin Receiver 2 Away Road, Awaytown, AW2 2BB' },
    ])
  })

  it('lists the saved addresses a line can go to, without the prompt', () => {
    expect(extractDeliveryLines(PAGE).value[0]?.saved).toEqual([
      { id: 'HOME', text: 'Sam Sender 1 Home Lane, Hometown, HT1 1AA' },
      { id: 'AWAY', text: 'Robin Receiver 2 Away Road, Awaytown, AW2 2BB' },
    ])
  })

  it('says the page has changed when it has no lines', () => {
    expect(() => extractDeliveryLines('<html><body><h1>Checkout</h1></body></html>')).toThrow(/delivery addresses page has changed/)
  })

  it('says the page has changed when a line has no address choice', () => {
    const html = '<html><body><span id="item-block-product-title-x"><span class="a-truncate-full">A kettle</span></span></body></html>'
    expect(() => extractDeliveryLines(html)).toThrow(/address choice/)
  })
})
