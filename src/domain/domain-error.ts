export type DomainErrorCode = 'invalid-asin' | 'invalid-quantity' | 'page-changed'

/** A failure with a code a client can act on. The tool layer turns it into an MCP error. */
export class DomainError extends Error {
  readonly code: DomainErrorCode

  constructor(code: DomainErrorCode, message: string) {
    super(message)
    this.name = 'DomainError'
    this.code = code
  }
}
