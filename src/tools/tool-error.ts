export type ToolErrorCode = 'signed-out' | 'robot-check' | 'profile-in-use'

export class ToolError extends Error {
  constructor(
    readonly code: ToolErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'ToolError'
  }
}
