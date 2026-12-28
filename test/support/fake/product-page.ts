import { insideScript, page } from './layout.js'
import type { FakeProduct, ProductKind } from './shop.js'

const QUANTITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const COVER_PANELS = ['', '-eu-enhanced', '-ld', '-eu-enhanced']

const HIDDEN_COVER = COVER_PANELS.map(
  suffix => `<div class="fake-cover" style="display: none">
    <span id="attachSiNoCoverage${suffix}"><input type="submit" value="No thanks"></span></div>`,
).join('')

const ADD_SCRIPT = `
  const purchase = { isSubscription: document.querySelector('.accordion-caption') !== null }
  const show = html => document.body.insertAdjacentHTML('beforeend', html)
  const post = path => fetch(path + '?asin=' + PRODUCT.asin, { method: 'POST' })
  const added = () => show('<div id="attach-added-to-cart-message">Added to basket</div>')
  const openPanel = panel => setTimeout(() => {
    panel.addEventListener('click', () => { panel.style.display = 'none'; post('/fake-decline-cover').then(added) })
    panel.style.display = 'block'
  }, 500)
  const offerCover = () => {
    const panels = document.querySelectorAll('.fake-cover')
    if (panels.length > 0) return openPanel(panels[1])
    show('<div id="attach-warranty"><input id="attachSiAddCoverage" type="submit" value="Add cover">' +
      '<input id="attachSiNoCoverage" type="submit" value="No thanks"></div>')
    document.getElementById('attachSiNoCoverage').addEventListener('click', () => post('/fake-decline-cover').then(added))
    document.getElementById('attachSiAddCoverage').addEventListener('click', () => post('/fake-add-cover').then(added))
  }
  document.querySelector('.fake-one-time')?.addEventListener('click', () => { purchase.isSubscription = false })
  document.querySelector('.fake-add').addEventListener('click', async () => {
    const quantity = document.getElementById('quantity').value
    const query = '&quantity=' + quantity + '&subscription=' + purchase.isSubscription
    const answer = await (await fetch('/fake-add-to-basket?asin=' + PRODUCT.asin + query, { method: 'POST' })).json()
    if (answer.offersCover) offerCover()
    else if (answer.isConfirmed) show('<div id="sw-atc-confirmation">Added to basket</div>')
  })
`

const PURCHASE_OPTIONS = `
  <div class="a-accordion-row"><div class="accordion-caption"><span>Subscribe &amp; Save</span></div></div>
  <div class="a-accordion-row"><div class="accordion-caption"><span class="fake-one-time">One-time purchase</span></div></div>
`

const BUTTONS: Readonly<Partial<Record<ProductKind, string>>> = {
  'alternative-button': '<input class="fake-add" name="submit.add-to-cart" type="submit" value="Add to Basket">',
  'unknown-button': '<button class="fake-add" id="redesigned-buy-button">Add to Basket</button>',
}

const ORDER_SCRIPT = `
  document.getElementById('add-to-cart-button').addEventListener('click', () => {
    fetch('/gp/buy/spc/handlers/static-submit-decoupled.html', { method: 'POST' }).catch(() => undefined)
    fetch('/checkout/p/p-000/spc/place-order', { method: 'POST' }).catch(() => undefined)
  })
`

const ORDER_BUTTON = `<input id="add-to-cart-button" type="submit" value="Add to Basket"><script>${ORDER_SCRIPT}</script>`

const TO_PAYMENT = '<script>location.href = "/gp/buy/payselect/handlers/display.html"</script>'

const STANDARD_BUTTON = '<input class="fake-add" id="add-to-cart-button" type="submit" value="Add to Basket">'

function quantitySelect(): string {
  const options = QUANTITIES.map(quantity => `<option value="${String(quantity)}">${String(quantity)}</option>`)
  return `<select id="quantity" name="quantity">${options.join('')}</select>`
}

function coverPanels(product: FakeProduct): string {
  return product.kind === 'hidden-protection-plans' ? HIDDEN_COVER : ''
}

function buyBox(product: FakeProduct): string {
  const options = product.kind === 'subscribe-and-save' ? PURCHASE_OPTIONS : ''
  const button = BUTTONS[product.kind] ?? STANDARD_BUTTON
  return `<span class="a-price priceToPay"><span class="a-offscreen">${product.price}</span></span>
    ${options}${quantitySelect()}${button}${coverPanels(product)}
    <script>const PRODUCT = ${insideScript({ asin: product.asin })};${ADD_SCRIPT}</script>`
}

const OUT_OF_STOCK = '<div id="availability"><div id="outOfStock"><span>Currently unavailable.</span></div></div>'

function titleOf(product: FakeProduct): string {
  if (product.kind === 'no-title') return `<h1 class="redesigned-heading">${product.title}</h1>`
  return `<h1 id="title"><span id="productTitle">${product.title}</span></h1>`
}

const RIGGED: Readonly<Partial<Record<ProductKind, string>>> = { 'places-order': ORDER_BUTTON, 'redirects-to-payment': TO_PAYMENT }

export function productPage(product: FakeProduct): string {
  const rigged = RIGGED[product.kind]
  if (rigged !== undefined) return page(`<div id="dp">${titleOf(product)}${rigged}</div>`)
  const offer = product.kind === 'unavailable' ? OUT_OF_STOCK : buyBox(product)
  return page(`<div id="dp">${titleOf(product)}${offer}</div>`)
}

export const noSuchProductPage = page('<h1>Sorry, we could not find that page</h1>')
