import { DomainError } from '../domain/domain-error.js'
import type { Site, SiteResult } from './site.js'
import { ToolError } from './tool-error.js'
import { errorResult, type ToolResult } from './tool-result.js'

export type ToolRun<Args> = (args: Args, site: Site) => Promise<ToolResult>
export type Guard = <Args>(run: ToolRun<Args>) => (args: Args) => Promise<ToolResult>

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function codeOf(error: unknown): string {
  return error instanceof ToolError || error instanceof DomainError ? error.code : 'failed'
}

export function guardFor(siteResult: SiteResult): Guard {
  return run => async args => {
    if (!siteResult.ok) return errorResult('not-configured', siteResult.problem)
    return run(args, siteResult.site).catch((error: unknown) => errorResult(codeOf(error), messageOf(error)))
  }
}
