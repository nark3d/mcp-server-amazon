import { ToolError } from '../tools/tool-error.js'

export class Unavailable extends ToolError {
  constructor(readonly retryInMs?: number) {
    super('amazon-unavailable', 'Amazon did not answer properly. Try again later.')
  }
}
