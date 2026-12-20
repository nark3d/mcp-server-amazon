export const FAKE_ASIN = 'B0FAKE0001'

const page = (body: string): string => `<!doctype html><html><head><title>Fake Amazon</title></head><body>${body}</body></html>`

const greeting = (text: string): string =>
  `<a id="nav-link-accountList" href="/gp/css/order-history"><span id="nav-link-accountList-nav-line-1">${text}</span></a>`

const SIGN_IN_SCRIPT = `
  for (const kind of ['keydown', 'input']) {
    document.addEventListener(kind, () => fetch('/fake-typed', { method: 'POST' }), true)
  }
  setInterval(async () => {
    const ready = await (await fetch('/fake-user-ready')).text()
    if (ready === 'true') document.getElementById('fake-sign-in').click()
  }, 200)
`

export const signInPage = page(`
  <form name="signIn">
    <input id="ap_email" type="email"><input id="ap_password" type="password">
    <input id="signInSubmit" type="submit" value="Sign in">
  </form>
  <a id="fake-sign-in" href="/fake-sign-in">Sign in as the test account holder</a>
  <script>${SIGN_IN_SCRIPT}</script>
`)

export const ordersPage = page(`${greeting('Hello, Test')}<div class="your-orders-content-container"></div>`)

export const basketPage = (quantity: number): string => page(`
  ${greeting('Hello, Test')}
  <div id="sc-active-cart">
    <div data-asin="${FAKE_ASIN}">
      <a class="sc-product-title sc-product-link" href="/dp/${FAKE_ASIN}"><span class="a-truncate-full">Fake kettle</span></a>
      <span class="apex-price-to-pay-value"><span class="a-offscreen">£19.99</span></span>
      <span data-a-selector="value">${String(quantity)}</span>
    </div>
  </div>
`)

export const searchPage = page(`
  ${greeting('Hello, sign in')}
  <div class="s-search-results">
    <div role="listitem" data-asin="${FAKE_ASIN}"><h2 aria-label="Fake kettle"><span>Fake kettle</span></h2></div>
  </div>
`)

const ADD_SCRIPT = `
  document.getElementById('add-to-cart-button').addEventListener('click', async () => {
    await fetch('/fake-add-to-basket', { method: 'POST' })
    document.body.insertAdjacentHTML('beforeend', '<div id="sw-atc-confirmation">Added to basket</div>')
  })
`

export const productPage = page(`
  <span id="productTitle">Fake kettle</span>
  <button id="add-to-cart-button">Add to basket</button>
  <script>${ADD_SCRIPT}</script>
`)

export const robotCheckPage = page(`
  <form method="get" action="/errors/validateCaptcha">
    <p>Enter the characters you see below</p><input id="captchacharacters" name="field-keywords">
  </form>
`)
