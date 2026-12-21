import { insideScript, page, SIGNED_IN_GREETING } from './layout.js'
import type { Purchase } from './gift-state.js'
import type { BasketLine, Shop } from './shop.js'

interface Checkout {
  readonly shop: Shop
  readonly purchase: Purchase
}

const SAVE_SCRIPT = `
  document.addEventListener('input', event => {
    const index = event.target.id.replace('message-area-', '')
    if (OBJECTS) document.getElementById('message-length-warning-' + index)?.classList.remove('aok-hidden')
  })
  const item = index => document.getElementById('item-' + index)
  const ticked = id => document.getElementById(id)?.checked === true
  const optionsOf = index => ({
    asin: item(index).dataset.fakeAsin,
    isGift: ticked('toggle-gift-item-checkbox-' + index),
    message: document.getElementById('message-area-' + index).value,
    wrap: ticked('gift-wrap-checkbox-' + index),
  })
  document.querySelector('#checkout-primary-continue-button-id input').addEventListener('click', async () => {
    const saved = JSON.stringify(Array.from({ length: COUNT }, (_, index) => optionsOf(index)))
    fetch('/fake-tracking-ping', { method: 'POST' })
    await new Promise(resolve => setTimeout(resolve, 600))
    await fetch(BASE + '/gift-options?saved=' + encodeURIComponent(saved), { method: 'POST' })
    location.href = BASE + '/spc'
  })
`

function wrapBox(held: BasketLine, index: number, { shop, purchase }: Checkout): string {
  if (shop.withoutWrap.has(held.asin)) return ''
  const checked = purchase.wraps.has(held.asin) ? ' checked=""' : ''
  return `<div class="a-checkbox a-checkbox-fancy"><label for="gift-wrap-checkbox-${String(index)}">
    <input id="gift-wrap-checkbox-${String(index)}" type="checkbox" name="wrap.${String(index)}" value="0#4"${checked}>
    <span class="a-label a-checkbox-label"><span> Wrap in a gift bag (100% recycled) – <span>£2.99</span> </span></span></label></div>`
}

function optionsBox(held: BasketLine, index: number, checkout: Checkout): string {
  const message = checkout.purchase.messages.get(held.asin) ?? 'Enjoy your gift!'
  return `<div id="gift-options-box-${String(index)}" class="a-section">
    <textarea maxlength="240" id="message-area-${String(index)}" rows="4" name="message.${String(index)}">${message}</textarea>
    <input type="text" value="Test Person" id="gift-message-sender-input-${String(index)}" name="senderName.${String(index)}">
    <div id="message-length-warning-${String(index)}" class="a-section aok-hidden">Message and sender name are too long</div>
    ${wrapBox(held, index, checkout)}</div>`
}

function giftItem(held: BasketLine, index: number, checkout: Checkout): string {
  const checked = checkout.shop.gifts.has(held.asin) ? ' checked=""' : ''
  return `<div id="item-${String(index)}" class="a-section" data-fake-asin="${held.asin}">
    <span data-testid=""><span class="a-truncate"><span class="a-truncate-full">${held.title}</span></span></span>
    <label for="toggle-gift-item-checkbox-${String(index)}"><input id="toggle-gift-item-checkbox-${String(index)}"
      type="checkbox" name="includeReceipt.${String(index)}" value="1"${checked}><span> This item is a gift. </span></label>
    ${optionsBox(held, index, checkout)}</div>`
}

export function giftOptionsPage(shop: Shop, purchase: Purchase): string {
  const items = [...purchase.lines].reverse()
  const base = `/checkout/p/${purchase.id}`
  const rows = items.map((held, index) => giftItem(held, index, { shop, purchase })).join('')
  const settings = `const BASE = ${insideScript(base)}; const COUNT = ${String(items.length)}; const OBJECTS = ${String(shop.objectsToGiftMessages)};`
  return page(`${SIGNED_IN_GREETING}<h2>Choose gift options</h2>
    <div id="checkout-gift-options-panel"><form id="main-continue-form" onsubmit="return false">${rows}</form>
    <span id="checkout-primary-continue-button-id"><input class="a-button-input" type="submit"><span>Save gift options</span></span></div>
    <h2>Payment method</h2><script>${settings}${SAVE_SCRIPT}</script>`)
}

export const orderReviewPage = page('<h1>Review your order</h1><input name="placeYourOrder1" type="submit" value="Buy now">')
