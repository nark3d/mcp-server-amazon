import { DomainError } from '../domain/domain-error.js'
import type { Site, SiteResult } from './site.js'
import { ToolError } from './tool-error.js'
import { errorResult, type ToolResult } from './tool-result.js'

export type ToolRun<Args> = (args: Args, site: Site) => Promise<ToolResult>
export type Guard = <Args>(run: ToolRun<Args>) => (args: Args) => Promise<ToolResult>

const UNEXPECTED = 'Something went wrong that the server did not expect. The detail is in the server log.'

function isOurOwn(error: unknown): error is ToolError | DomainError {
  return error instanceof ToolError || error instanceof DomainError
}

function failure(error: unknown): ToolResult {
  if (isOurOwn(error)) return errorResult(error.code, error.message)
  console.error('[ERROR] Unexpected failure in a tool:', error)
  return errorResult('failed', UNEXPECTED)
}

export function guardFor(siteResult: SiteResult): Guard {
  return run => async args => {
    if (!siteResult.ok) return errorResult('not-configured', siteResult.problem)
    return run(args, siteResult.site).catch(failure)
  }
}
