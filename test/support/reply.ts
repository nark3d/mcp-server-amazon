import assert from 'node:assert/strict'
import type { AmazonWorld, CallOutcome } from './world.js'

function contentOf(outcome: CallOutcome | undefined): { text: string; isError: boolean } {
  assert.ok(outcome?.kind === 'result', `the call was expected to return a tool result: ${JSON.stringify(outcome)}`)
  const text = outcome.result.content.map(part => (part.type === 'text' ? part.text : '')).join('')
  return { text, isError: outcome.result.isError === true }
}

export function textOf(outcome: CallOutcome | undefined): string {
  const { text, isError } = contentOf(outcome)
  assert.ok(!isError, `the call failed: ${text}`)
  return text
}

export function errorText(world: AmazonWorld): string {
  const { text, isError } = contentOf(world.outcome)
  assert.ok(isError, `the tool result should be flagged as an error: ${text}`)
  return text
}

export function replyOf(world: AmazonWorld): unknown {
  return JSON.parse(textOf(world.outcome))
}

export function anyText(world: AmazonWorld): string {
  return contentOf(world.outcome).text
}
