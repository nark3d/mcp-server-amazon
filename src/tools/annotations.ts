import type { ToolAnnotations } from '@modelcontextprotocol/sdk/types.js'

export const READS_AMAZON: ToolAnnotations = { readOnlyHint: true, openWorldHint: true }

export const ADDS_TO_THE_BASKET: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
}

export const REMOVES_FROM_THE_BASKET: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: true,
  openWorldHint: true,
}

export const SHOWS_A_WINDOW: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
}

export const CHANGES_THE_BASKET: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
}
