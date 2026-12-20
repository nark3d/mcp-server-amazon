import { configPath } from '../config/config-path.js'
import { profileDir } from '../config/profile-dir.js'
import type { SessionSettings } from './session.js'

const DEFAULT_IDLE_MS = 5 * 60 * 1000

type Environment = Readonly<Record<string, string | undefined>>

export function idleMs(environment: Environment): number {
  const asked = Number(environment.MCP_AMAZON_IDLE_MS)
  return Number.isFinite(asked) && asked > 0 ? asked : DEFAULT_IDLE_MS
}

export function sessionSettings(environment: Environment, homeFolder: string): SessionSettings {
  return { profileDir: profileDir(configPath(environment, homeFolder)), idleMs: idleMs(environment) }
}
