import { insideScript, page, SIGNED_IN_GREETING } from './layout.js'
import type { BasketLine, Shop } from './shop.js'

const POUNDS = /^£(\d+\.\d\d)$/

function title(held: BasketLine): string {
  return `<a class="a-link-normal sc-product-link sc-product-title" href="/dp/${held.asin}">
    <span class="a-truncate"><span class="a-truncate-full a-offscreen">${held.title}</span></span></a>`
}

function price(held: BasketLine): string {
  return `<div class="sc-item-price-block"><span class="a-price apex-price-to-pay-value">
    <span class="a-offscreen">${held.price}</span></span></div>`
}

function row(held: BasketLine, itemType: 'active' | 'saved'): string {
  return `<div class="a-row sc-list-item" role="listitem" data-asin="${held.asin}" data-itemtype="${itemType}">
    ${title(held)}${price(held)}
    <fieldset name="sc-quantity"><span data-a-selector="value">${String(held.quantity)}</span></fieldset>
    <span data-action="delete-${itemType}"><input type="submit" value="Delete"></span>
  </div>`
}

function pence(held: BasketLine): number {
  const pounds = POUNDS.exec(held.price)
  return pounds === null ? 0 : Math.round(Number(pounds[1]) * 100) * held.quantity
}

function subtotal(basket: readonly BasketLine[]): string {
  const total = basket.reduce((sum, held) => sum + pence(held), 0)
  return `<div data-name="Subtotals" class="sc-subtotal">
    <span id="sc-subtotal-amount-activecart"><span class="sc-price">£${(total / 100).toFixed(2)}</span></span></div>
    <a id="sc-buy-box-ptc-button" href="/checkout/entry/cart">Proceed to Checkout</a>`
}

const EMPTY = '<h2>Your Amazon Basket is empty</h2>'

function activeItems(basket: readonly BasketLine[]): string {
  if (basket.length === 0) return EMPTY
  const rows = basket.map(held => row(held, 'active')).join('')
  return `<form id="activeCartViewForm" data-name="Active Items" onsubmit="return false">${rows}</form>${subtotal(basket)}`
}

function savedItems(saved: readonly BasketLine[]): string {
  if (saved.length === 0) return ''
  return `<div id="sc-saved-cart"><h2>Saved for later</h2>${saved.map(held => row(held, 'saved')).join('')}</div>`
}

const DELETE_SCRIPT = `
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-action="delete-active"] input')
    if (button === null) return
    const row = button.closest('[data-asin]')
    await fetch('/fake-delete?asin=' + row.dataset.asin, { method: 'POST' })
    row.remove()
  })
`

function showLater(html: string, delayMs: number): string {
  return `<div class="sc-loading">Loading your basket</div>
    <script>setTimeout(() => { document.getElementById('sc-active-cart').innerHTML = ${insideScript(html)} }, ${String(delayMs)})</script>`
}

export function basketPage(shop: Shop, showItemsAfterMs: number): string {
  const items = activeItems(shop.basket)
  const shown = showItemsAfterMs === 0 ? items : showLater(items, showItemsAfterMs)
  return page(`${SIGNED_IN_GREETING}
    <div id="sc-active-cart" data-name="Active Cart">${shown}</div>
    ${savedItems(shop.saved)}<script>${DELETE_SCRIPT}</script>`)
}
