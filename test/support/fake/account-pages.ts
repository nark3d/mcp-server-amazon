import { page } from './layout.js'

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

const ROBOT_CHECK_SCRIPT = `
  for (const kind of ['keydown', 'input']) {
    document.addEventListener(kind, () => fetch('/fake-typed', { method: 'POST' }), true)
  }
  for (const kind of ['mousedown', 'click']) {
    document.addEventListener(kind, () => fetch('/fake-clicked', { method: 'POST' }), true)
  }
`

export const robotCheckPage = page(`
  <form method="get" action="/errors/validateCaptcha">
    <p>Enter the characters you see below</p><input id="captchacharacters" name="field-keywords">
    <button type="submit">Continue shopping</button>
  </form>
  <script>${ROBOT_CHECK_SCRIPT}</script>
`)
