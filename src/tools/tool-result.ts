import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

export type ToolResult = CallToolResult

export function textResult(text: string): ToolResult {
  return { content: [{ type: 'text', text }] }
}

export function jsonResult(value: unknown): ToolResult {
  return textResult(JSON.stringify(value, null, 2))
}

export function errorResult(code: string, message: string): ToolResult {
  return { content: [{ type: 'text', text: `[${code}] ${message}` }], isError: true }
}
