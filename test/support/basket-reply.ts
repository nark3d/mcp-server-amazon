import assert from 'node:assert/strict'
import type { BasketLine } from './fake/shop.js'
import { replyOf, textOf } from './reply.js'
import type { AmazonWorld } from './world.js'

export type ReplyPrice = { amount: number; currency: string } | 'unknown' | null

export interface ReplyItem {
  readonly asin: string
  readonly title: string | null
  readonly price: ReplyPrice
  readonly quantity: number | null
}

export interface BasketReply {
  readonly isEmpty: boolean
  readonly items: ReplyItem[]
  readonly subtotal: ReplyPrice
}

const POUNDS = /^£(\d+\.\d\d)$/

export function pounds(price: string): ReplyPrice {
  const amount = POUNDS.exec(price)?.[1]
  return amount === undefined ? 'unknown' : { amount: Number(amount), currency: 'GBP' }
}

function asReplyItem(held: BasketLine): ReplyItem {
  return { asin: held.asin, title: held.title, price: pounds(held.price), quantity: held.quantity }
}

function whatTheStandInHolds({ asin, title, price, quantity }: ReplyItem): ReplyItem {
  return { asin, title, price, quantity }
}

export function basketReply(world: AmazonWorld): BasketReply {
  return replyOf(world) as BasketReply
}

export function assertReplySaysEmpty(world: AmazonWorld): void {
  const text = textOf(world.outcome)
  if (text.startsWith('{')) assert.equal((replyOf(world) as { basketIsEmpty: boolean }).basketIsEmpty, true)
  else assert.match(text, /basket is empty/i)
}

export function assertReplyIsTheBasket(world: AmazonWorld): void {
  const { basket } = world.fakeAmazon.shop
  if (basket.length === 0) assertReplySaysEmpty(world)
  else assert.deepEqual(basketReply(world).items.map(whatTheStandInHolds), basket.map(asReplyItem))
}

export function replyItem(world: AmazonWorld, asin: string): ReplyItem {
  const item = basketReply(world).items.find(candidate => candidate.asin === asin)
  assert.ok(item !== undefined, `${asin} is not in the reply`)
  return item
}
