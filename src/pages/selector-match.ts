import { eachElement, type Elements } from './html-scope.js'

/** Where a value is read from: the text of an element, or one of its attributes. */
export interface Source {
  readonly css: string
  readonly attribute?: string
}

/** Stands for the element being searched, for a value kept on the row itself. */
export const SELF = ''

export interface ValueMatch {
  readonly value: string
  readonly selector: string
  readonly isFallback: boolean
}

export interface ElementsMatch {
  readonly elements: Elements[]
  readonly selector: string
  readonly isFallback: boolean
}

export function text(css: string): Source {
  return { css }
}

export function attribute(css: string, name: string): Source {
  return { css, attribute: name }
}

function describe(source: Source): string {
  return source.attribute === undefined ? source.css : `${source.css}@${source.attribute}`
}

function select(scope: Elements, css: string): Elements {
  return css === SELF ? scope : scope.find(css)
}

function rawValue(element: Elements, source: Source): string | undefined {
  return source.attribute === undefined ? element.text() : element.attr(source.attribute)
}

function valueOf(scope: Elements, source: Source): string {
  const raw = rawValue(select(scope, source.css).first(), source) ?? ''
  return raw.replace(/\s+/g, ' ').trim()
}

/** The first source in the list that gives a value wins. Later ones are fallbacks. */
export function matchValue(scope: Elements, sources: readonly Source[]): ValueMatch | undefined {
  for (const [index, source] of sources.entries()) {
    const value = valueOf(scope, source)
    if (value !== '') return { value, selector: describe(source), isFallback: index > 0 }
  }
  return undefined
}

/** The first selector in the list that finds any element wins. Later ones are fallbacks. */
export function matchElements(scope: Elements, selectors: readonly string[]): ElementsMatch | undefined {
  for (const [index, selector] of selectors.entries()) {
    const elements = eachElement(scope.find(selector))
    if (elements.length > 0) return { elements, selector, isFallback: index > 0 }
  }
  return undefined
}
