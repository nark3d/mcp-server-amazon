const HOUR_MS = 3_600_000

export interface PacingLimits {
  readonly minGapMs: number
  readonly maxPagesPerHour: number
}

export type PageTurn = { kind: 'go'; waitMs: number } | { kind: 'refuse'; retryInMs: number }

function refusal(lastHour: readonly number[], now: number, limits: PacingLimits): PageTurn | undefined {
  if (lastHour.length < limits.maxPagesPerHour) return undefined
  const oldest = lastHour.at(0)
  return oldest === undefined ? undefined : { kind: 'refuse', retryInMs: oldest + HOUR_MS - now }
}


export function nextPageTurn(history: readonly number[], now: number, limits: PacingLimits): PageTurn {
  const lastHour = history.filter(openedAt => now - openedAt < HOUR_MS)
  const sinceLast = now - (lastHour.at(-1) ?? -Infinity)
  const go: PageTurn = { kind: 'go', waitMs: Math.max(0, limits.minGapMs - sinceLast) }
  return refusal(lastHour, now, limits) ?? go
}
