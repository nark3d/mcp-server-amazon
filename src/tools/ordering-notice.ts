import type { ConfigResult } from '../config/config-schema.js'

const NOTICE =
  '[WARN] ordering is enabled in the config but is not built. No purchase tool is registered. See docs/adr/0001.'

/** What to log when someone has switched ordering on. */
export function orderingNotice(configResult: ConfigResult): string | undefined {
  if (!configResult.ok) return undefined
  return configResult.config.ordering.enabled ? NOTICE : undefined
}
