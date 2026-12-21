export type ToolErrorCode =
  | 'signed-out'
  | 'robot-check'
  | 'profile-in-use'
  | 'rate-limited'
  | 'amazon-unavailable'
  | 'not-found'
  | 'unavailable'
  | 'not-verified'
  | 'not-in-basket'
  | 'page-changed'
  | 'no-gift-option'
  | 'checkout-stop'
  | 'gift-item-not-found'
  | 'invalid-gift-message'
  | 'gift-message-refused'
  | 'no-checkout'
  | 'checkout-window-open'
  | 'address-not-found'
  | 'delivery-item-not-found'

export class ToolError extends Error {
  constructor(
    readonly code: ToolErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'ToolError'
  }
}
