const DECIMAL = /\d+(?:[.,]\d+)?/
const WHOLE = /\d[\d.,\s]*/

function firstMatch(pattern: RegExp, text: string | undefined): string | undefined {
  return pattern.exec(text ?? '')?.[0]
}

/** The first number in the text, such as 4.5 in "4.5 out of 5 stars". Null when there is none. */
export function readDecimal(text: string | undefined): number | null {
  const found = firstMatch(DECIMAL, text)
  return found === undefined ? null : Number(found.replace(',', '.'))
}

/** The first whole number in the text, such as 1234 in "1,234 Reviews". Null when there is none. */
export function readWholeNumber(text: string | undefined): number | null {
  const found = firstMatch(WHOLE, text)
  return found === undefined ? null : Number(found.replace(/\D/g, ''))
}
