import { page, SIGNED_IN_GREETING } from './layout.js'

export interface FakeOrder {
  readonly number: string
  readonly recipient: string
  readonly street: string
}

const headerItem = (label: string, value: string): string =>
  `<li class="order-header__header-list-item">
    <div class="a-row a-size-mini"><span class="a-color-secondary a-text-caps">${label}</span></div>
    <div class="a-row"><span class="a-size-base a-color-secondary">${value}</span></div></li>`

function recipient(order: FakeOrder): string {
  return `<li class="order-header__header-list-item"><div class="yohtmlc-recipient">
    <div class="a-row a-size-mini"><span class="a-color-secondary a-text-caps">Dispatch to</span></div>
    <div class="a-row a-size-base"><a class="a-popover-trigger">${order.recipient}</a>
      <div id="a-popover-shippingAddress-1" class="a-popover-preload">
        <div class="a-row"><h5>${order.recipient}</h5></div>
        <div class="a-row">${order.street}<br>Testtown<br>TE5 7ST</div>
        <div class="a-row">United Kingdom</div></div></div></div></li>`
}

const ITEMS = `
  <div class="item-box"><div class="yohtmlc-product-title"><a href="/dp/B0TESTAAA1?ref=test">Test Kettle</a></div></div>
  <div class="item-box"><div class="yohtmlc-product-title"><a href="/gp/product/B0TESTAAA3/ref=test">Test Mug</a></div></div>
`

function card(order: FakeOrder): string {
  return `<div class="order-card js-order-card">
    <div class="a-box order-header"><ul class="order-header__header-list">
      ${headerItem('Order placed', '20 December 2026')}${headerItem('Total', '£31.49')}${recipient(order)}
      <li class="order-header__header-list-item"><div class="yohtmlc-order-id">
        <span class="a-color-secondary a-text-caps">Order #</span><span class="a-color-secondary">${order.number}</span>
      </div></li></ul></div>
    <div class="a-box delivery-box"><div class="yohtmlc-shipment-status-primaryText">
      <h3><span class="delivery-box__primary-text">Delivered 22 December</span></h3></div>${ITEMS}</div></div>`
}

export function ordersPage(orders: readonly FakeOrder[]): string {
  const cards = orders.map(card).join('')
  return page(`${SIGNED_IN_GREETING}<section class="your-orders-content-container">${cards}</section>`)
}
