const STORE_LINK = /^Visit the (.+) Store$/
const BRAND_LABEL = /^Brand:\s*/

function withoutWrapping(text: string): string {
  return text.replace(STORE_LINK, '$1').replace(BRAND_LABEL, '')
}

export function brandFrom(byline: string | undefined): string | null {
  const brand = withoutWrapping((byline ?? '').trim())
  return brand === '' ? null : brand
}
