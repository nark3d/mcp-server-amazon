import { z } from 'zod'
import { DomainError } from './domain-error.js'
import { LONGEST_GIFT_MESSAGE } from './gift-options.js'

const WEB_ADDRESS = /https?:\/\/|www\./i

const REFUSAL =
  '[invalid-gift-message] A gift message is 1 to 240 characters and cannot hold a web address. Amazon refuses anything else.'

export const giftMessageArgument = z
  .string()
  .catch('')
  .describe('The gift message, exactly as it should be printed. 1 to 240 characters, no web addresses.')

function isAllowed(message: string): boolean {
  return message.length > 0 && message.length <= LONGEST_GIFT_MESSAGE && !WEB_ADDRESS.test(message)
}

export function parseGiftMessage(given: unknown): string {
  const message = typeof given === 'string' ? given.trim() : ''
  if (!isAllowed(message)) throw new DomainError('invalid-gift-message', REFUSAL)
  return message
}
