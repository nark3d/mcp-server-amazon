export type DomainErrorCode = 'invalid-asin' | 'invalid-quantity' | 'invalid-gift-message' | 'page-changed'

export class DomainError extends Error {
  readonly code: DomainErrorCode

  constructor(code: DomainErrorCode, message: string) {
    super(message)
    this.name = 'DomainError'
    this.code = code
  }
}
