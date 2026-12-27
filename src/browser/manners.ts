import type { Patience } from '../cli/wait-for-sign-in.js'
import type { Config } from '../config/config-schema.js'
import type { PacingLimits } from '../pacing/page-budget.js'

type Environment = Readonly<Record<string, string | undefined>>

const UNPACED: PacingLimits = { minGapMs: 0, maxPagesPerHour: 100_000 }

function pointsAtStandIn(environment: Environment): boolean {
  return environment.MCP_AMAZON_TEST_ORIGIN !== undefined
}

export function pacingLimits(pacing: Config['pacing'], environment: Environment): PacingLimits {
  if (pointsAtStandIn(environment)) return UNPACED
  return { minGapMs: pacing.minGapSeconds * 1000, maxPagesPerHour: pacing.maxPagesPerHour }
}

export function renewalPatience(environment: Environment): Patience {
  return pointsAtStandIn(environment) ? { timeoutMs: 2000, pollMs: 100 } : { timeoutMs: 20_000, pollMs: 500 }
}

export function retryPauses(environment: Environment): readonly number[] {
  return pointsAtStandIn(environment) ? [200, 200] : [2000, 6000]
}
