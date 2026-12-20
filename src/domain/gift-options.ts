import type { Price } from './money.js'

export type GiftWrap =
  | { readonly available: false }
  | { readonly available: true; readonly chosen: boolean; readonly label: string; readonly price: Price }

export interface GiftOptions {
  readonly index: number
  readonly title: string
  readonly variant: string | null
  readonly isGift: boolean
  readonly message: string | null
  readonly wrap: GiftWrap
}

export const LONGEST_GIFT_MESSAGE = 240
