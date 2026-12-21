import type { Purchase } from './gift-state.js'
import { insideScript, page, SIGNED_IN_GREETING } from './layout.js'
import type { BasketLine, Shop } from './shop.js'

const CHANGE_SCRIPT = `
  document.addEventListener('change', async event => {
    const choice = event.target
    if (choice.name !== 'line-item-address') return
    await fetch(BASE + '/set/ship-to-multi?asin=' + choice.dataset.fakeAsin + '&destination=' + choice.value, { method: 'POST' })
    location.reload()
  })
`

function shown(address: string): string {
  const [name, ...rest] = address.split(', ')
  return `<span class="a-text-bold"><span class="break-word">${name}</span></span> <span class="break-word">${rest.join(', ')}</span>`
}

function option(address: string, index: number, chosen: string): string {
  const selected = address === chosen ? ' selected=""' : ''
  return `<option value="${String(index)}"${selected}> ${shown(address)} </option>`
}

function lineIdOf(held: BasketLine): string {
  return Buffer.from(`line:${held.asin}`).toString('base64')
}

function lineOf(shop: Shop, purchase: Purchase): (held: BasketLine) => string {
  return held => {
    const chosen = purchase.deliveries.get(held.asin) ?? shop.homeAddress
    const options = shop.addressBook.map((address, index) => option(address, index, chosen)).join('')
    return `<span id="item-block-product-title-${lineIdOf(held)}" role="heading"><span class="a-truncate">
      <span class="a-truncate-full a-offscreen">${held.title}</span></span></span>
      <div id="line-item-parent-view-${lineIdOf(held)}"><select name="line-item-address" data-fake-asin="${held.asin}">
      <option class="a-prompt" value="">${chosen}</option>${options}</select></div>`
  }
}

export function deliveryAddressesPage(shop: Shop, purchase: Purchase): string {
  const lines = purchase.lines.map(lineOf(shop, purchase)).join('')
  const settings = `const BASE = ${insideScript(`/checkout/p/${purchase.id}`)};`
  return page(`${SIGNED_IN_GREETING}<h2>Choose delivery addresses</h2>${lines}
    <a href="/checkout/p/${purchase.id}/spc">Review order</a><script>${settings}${CHANGE_SCRIPT}</script>`)
}
