import { cleanText } from './clean-text.js'
import { eachElement, type Elements } from './html-scope.js'

export interface Source {
  readonly css: string
  readonly attribute?: string
}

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

const NOT_SHOWN_TO_A_READER = 'style, script, noscript, template'

function wordsIn(element: Elements): string {
  const copy = element.clone()
  copy.find(NOT_SHOWN_TO_A_READER).remove()
  return copy.text()
}

function rawValue(element: Elements, source: Source): string | undefined {
  return source.attribute === undefined ? wordsIn(element) : element.attr(source.attribute)
}

function valueOf(scope: Elements, source: Source): string {
  const raw = rawValue(select(scope, source.css).first(), source) ?? ''
  return cleanText(raw)
}

export function matchValue(scope: Elements, sources: readonly Source[]): ValueMatch | undefined {
  for (const [index, source] of sources.entries()) {
    const value = valueOf(scope, source)
    if (value !== '') return { value, selector: describe(source), isFallback: index > 0 }
  }
  return undefined
}

export function matchElements(scope: Elements, selectors: readonly string[]): ElementsMatch | undefined {
  for (const [index, selector] of selectors.entries()) {
    const elements = eachElement(scope.find(selector))
    if (elements.length > 0) return { elements, selector, isFallback: index > 0 }
  }
  return undefined
}
