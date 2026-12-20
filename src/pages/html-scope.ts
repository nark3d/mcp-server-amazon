import { load, type CheerioAPI } from 'cheerio'

export type Elements = ReturnType<ReturnType<CheerioAPI['root']>['find']>

export function parsePage(html: string): Elements {
  return load(html).root().find('html')
}

export function eachElement(elements: Elements): Elements[] {
  return Array.from({ length: elements.length }, (_, index) => elements.eq(index))
}
