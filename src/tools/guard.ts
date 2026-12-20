import { amazonOrigin } from '../config/amazon-origin.js'
import type { Config, ConfigResult } from '../config/config-schema.js'
import { errorResult, type ToolResult } from './tool-result.js'

type Environment = Readonly<Record<string, string | undefined>>

export interface Site {
  readonly config: Config
  readonly origin: string
}

export type ToolRun<Args> = (args: Args, site: Site) => Promise<ToolResult>
export type Guard = <Args>(run: ToolRun<Args>) => (args: Args) => Promise<ToolResult>

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** Wraps every tool: no valid config means no call to Amazon, and a failure is an MCP error. */
export function guardFor(configResult: ConfigResult, environment: Environment): Guard {
  return run => async args => {
    if (!configResult.ok) return errorResult('not-configured', configResult.problem)
    const { config } = configResult
    const site = { config, origin: amazonOrigin(config.domain, environment) }
    return run(args, site).catch((error: unknown) => errorResult('failed', messageOf(error)))
  }
}
