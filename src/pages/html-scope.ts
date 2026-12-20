import { load, type CheerioAPI } from 'cheerio'

/** A set of elements. Named here because cheerio does not export its node types. */
export type Elements = ReturnType<ReturnType<CheerioAPI['root']>['find']>

/** The whole page as one element to search inside. Nothing is fetched or run. */
export function parsePage(html: string): Elements {
  return load(html).root().find('html')
}

/** Each element as a set of its own, so it can be searched on its own. */
export function eachElement(elements: Elements): Elements[] {
  return Array.from({ length: elements.length }, (_, index) => elements.eq(index))
}
