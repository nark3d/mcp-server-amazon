import { homedir } from 'node:os'
import { AmazonBrowser } from '../browser/amazon-browser.js'
import { pacingLimits, renewalPatience, retryPauses } from '../browser/manners.js'
import { sessionRenewer } from '../browser/renew-session.js'
import type { BrowserSession } from '../browser/session.js'
import { KeptCheckout } from '../checkout/kept-checkout.js'
import { amazonOrigin } from '../config/amazon-origin.js'
import { configPath } from '../config/config-path.js'
import type { Config, ConfigResult } from '../config/config-schema.js'
import { diagnosticsDir, pageKeeper } from '../diagnostics/page-keeper.js'
import { marketplaceFor, type Marketplace } from '../domain/marketplace.js'
import { Pacer } from '../pacing/pacer.js'

type Environment = Readonly<Record<string, string | undefined>>

export interface Site {
  readonly config: Config
  readonly origin: string
  readonly marketplace: Marketplace
  readonly browser: AmazonBrowser
  readonly checkout: KeptCheckout
}

export type SiteResult = { ok: true; site: Site } | { ok: false; problem: string }

function browserFor(config: Config, environment: Environment, session: BrowserSession): AmazonBrowser {
  const pacer = new Pacer(pacingLimits(config.pacing, environment))
  const keepPage = pageKeeper(config.diagnostics.savePages, diagnosticsDir(configPath(environment, homedir())))
  const renewal = { origin: amazonOrigin(config.domain, environment), patience: renewalPatience(environment) }
  const manners = { pacer, retryPauses: retryPauses(environment), keepPage }
  return new AmazonBrowser(session, manners, sessionRenewer(session, renewal))
}

export function siteFor(configResult: ConfigResult, environment: Environment, session: BrowserSession): SiteResult {
  if (!configResult.ok) return configResult
  const { config } = configResult
  const origin = amazonOrigin(config.domain, environment)
  const marketplace = marketplaceFor(config.domain, amazonOrigin(config.domain, {}))
  const browser = browserFor(config, environment, session)
  return { ok: true, site: { config, origin, marketplace, browser, checkout: new KeptCheckout() } }
}
