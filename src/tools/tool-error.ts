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

export class ToolError extends Error {
  constructor(
    readonly code: ToolErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'ToolError'
  }
}
