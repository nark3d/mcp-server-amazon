export const page = (body: string): string =>
  `<!doctype html><html lang="en-gb"><head><title>Fake Amazon</title></head><body>${body}</body></html>`

export const greeting = (text: string): string =>
  `<a id="nav-link-accountList" href="/gp/css/order-history"><span id="nav-link-accountList-nav-line-1">${text}</span></a>`

export const SIGNED_IN_GREETING = greeting('Hello, Test')

export function insideScript(value: unknown): string {
  return JSON.stringify(value).replaceAll('</', String.raw`<\/`)
}
