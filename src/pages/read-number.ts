const DECIMAL = /\d+(?:[.,]\d+)?/
const WHOLE = /\d[\d.,\s]*/

function firstMatch(pattern: RegExp, text: string | undefined): string | undefined {
  return pattern.exec(text ?? '')?.[0]
}

export function readDecimal(text: string | undefined): number | null {
  const found = firstMatch(DECIMAL, text)
  return found === undefined ? null : Number(found.replace(',', '.'))
}

export function readWholeNumber(text: string | undefined): number | null {
  const found = firstMatch(WHOLE, text)
  return found === undefined ? null : Number(found.replace(/\D/g, ''))
}
