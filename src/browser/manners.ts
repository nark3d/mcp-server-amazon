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

export function retryPauses(environment: Environment): readonly number[] {
  return pointsAtStandIn(environment) ? [200, 200] : [2000, 6000]
}
