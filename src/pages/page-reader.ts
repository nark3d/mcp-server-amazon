import type { Elements } from './html-scope.js'
import { pageChanged, type PageName } from './page-changed.js'
import { matchElements, matchValue, type Source } from './selector-match.js'

export interface ValueField {
  readonly name: string
  readonly sources: readonly Source[]
}

export interface ElementsField {
  readonly name: string
  readonly selectors: readonly string[]
}

/** A field that was read with something other than its first selector. Worth a line in the log. */
export interface FallbackUse {
  readonly field: string
  readonly selector: string
}

/** What an extractor returns: the domain value and the fallbacks it took to read it. */
export interface Extracted<T> {
  readonly value: T
  readonly fallbacks: readonly FallbackUse[]
}

interface Match {
  readonly selector: string
  readonly isFallback: boolean
}

/** Reads the fields of one page and remembers which fallback selectors were needed. */
export class PageReader {
  private readonly used = new Map<string, FallbackUse>()

  constructor(private readonly page: PageName) {}

  value(scope: Elements, field: ValueField): string | undefined {
    const match = matchValue(scope, field.sources)
    this.note(field.name, match)
    return match?.value
  }

  required(scope: Elements, field: ValueField): string {
    const value = this.value(scope, field)
    if (value === undefined) throw pageChanged(this.page, field.name)
    return value
  }

  elements(scope: Elements, field: ElementsField): Elements[] {
    const match = matchElements(scope, field.selectors)
    this.note(field.name, match)
    return match?.elements ?? []
  }

  done<T>(value: T): Extracted<T> {
    return { value, fallbacks: [...this.used.values()] }
  }

  private note(field: string, match: Match | undefined): void {
    if (!match?.isFallback) return
    this.used.set(`${field}|${match.selector}`, { field, selector: match.selector })
  }
}
