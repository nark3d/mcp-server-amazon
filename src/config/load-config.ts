import { existsSync, readFileSync } from 'node:fs'
import type { ConfigResult } from './config-schema.js'
import { parseConfig } from './parse-config.js'

const EXAMPLE = '{ "domain": "amazon.co.uk" }'

function readJson(path: string): ConfigResult | { ok: true; json: unknown } {
  try {
    return { ok: true, json: JSON.parse(readFileSync(path, 'utf8')) as unknown }
  } catch {
    return { ok: false, problem: `The config file at ${path} is not valid JSON.` }
  }
}

/** Reads and checks the config file. A missing or invalid file is a result, not an exception. */
export function loadConfig(path: string): ConfigResult {
  if (!existsSync(path)) {
    return { ok: false, problem: `There is no config file. Create ${path} containing at least ${EXAMPLE}` }
  }
  const read = readJson(path)
  if (!('json' in read)) return read
  return parseConfig(read.json)
}
