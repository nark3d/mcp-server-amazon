import type { ZodIssue } from 'zod'
import { configSchema, type ConfigResult } from './config-schema.js'

function settingNames(issue: ZodIssue): string[] {
  const path = issue.path.map(String)
  if (issue.code !== 'unrecognized_keys') return [path.join('.')]
  return issue.keys.map(key => [...path, key].join('.'))
}

function describeIssue(issue: ZodIssue): string {
  const names = settingNames(issue)
    .map(name => `"${name}"`)
    .join(', ')
  return `${names}: ${issue.message}`
}

/** Checks a config that has already been read. Unknown settings are refused, not ignored. */
export function parseConfig(input: unknown): ConfigResult {
  const parsed = configSchema.safeParse(input)
  if (parsed.success) return { ok: true, config: parsed.data }
  const problems = parsed.error.issues.map(describeIssue).join('; ')
  return { ok: false, problem: `Invalid setting in the config file. ${problems}` }
}
