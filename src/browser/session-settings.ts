import { configPath } from '../config/config-path.js'
import { profileDir } from '../config/profile-dir.js'
import type { WindowMode } from './launch-options.js'
import type { SessionSettings } from './session.js'

const DEFAULT_IDLE_MS = 10_000
const DEFAULT_PROFILE_WAIT_MS: Readonly<Record<WindowMode, number>> = { headless: 60_000, visible: 120_000 }

type Environment = Readonly<Record<string, string | undefined>>

function askedFor(value: string | undefined, fallback: number): number {
  const asked = Number(value)
  return Number.isFinite(asked) && asked > 0 ? asked : fallback
}

export function idleMs(environment: Environment): number {
  return askedFor(environment.MCP_AMAZON_IDLE_MS, DEFAULT_IDLE_MS)
}

export function profileWaitMs(environment: Environment, mode: WindowMode): number {
  return askedFor(environment.MCP_AMAZON_PROFILE_WAIT_MS, DEFAULT_PROFILE_WAIT_MS[mode])
}

export function sessionSettings(environment: Environment, homeFolder: string): SessionSettings {
  return { profileDir: profileDir(configPath(environment, homeFolder)), idleMs: idleMs(environment) }
}
