import { DomainError } from '../domain/domain-error.js'

export type PageName = 'basket' | 'product' | 'search' | 'orders'

/** Amazon has changed a page so far that a field the server needs cannot be found. */
export function pageChanged(page: PageName, field: string): DomainError {
  return new DomainError('page-changed', `The ${page} page has changed: no known selector matched the ${field}.`)
}
