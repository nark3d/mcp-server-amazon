export interface Variant {
  readonly name: string
  readonly value: string
}

const NAME_AND_VALUE = /^([^:]+):\s*(\S.*)$/

function variantFrom(line: string): Variant[] {
  const match = NAME_AND_VALUE.exec(line.trim())
  return match === null ? [] : [{ name: match[1].trim(), value: match[2].trim() }]
}

export function variantsFrom(lines: readonly string[]): Variant[] {
  return lines.flatMap(variantFrom)
}
