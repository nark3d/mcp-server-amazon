import { Given } from '@cucumber/cucumber'
import type { AmazonWorld } from '../support/world.js'

const DOMAIN = { domain: 'amazon.co.uk' }

const INVALID_CONFIGS = new Map<string, object>([
  ['no domain', {}],
  ['domain "example.com"', { domain: 'example.com' }],
  ['an unknown key "ordering.enable"', { ...DOMAIN, ordering: { enable: true } }],
  ['ordering.enabled set to "yes"', { ...DOMAIN, ordering: { enabled: 'yes' } }],
])

/** Turns "basket.allowClear" and true into { basket: { allowClear: true } }. */
function nested(path: string, value: unknown): object {
  return path
    .split('.')
    .reverse()
    .reduce<unknown>((inner, key) => ({ [key]: inner }), value) as object
}

Given('a config file with domain {string} and no other settings', function (this: AmazonWorld, domain: string) {
  this.writeConfig({ domain })
})

Given('a config file with ordering disabled', function (this: AmazonWorld) {
  this.writeConfig({ ...DOMAIN, ordering: { enabled: false } })
})

Given('a config file with ordering enabled', function (this: AmazonWorld) {
  this.writeConfig({ ...DOMAIN, ordering: { enabled: true } })
})

Given('a config file with {string} set to {word}', function (this: AmazonWorld, setting: string, value: string) {
  this.writeConfig({ ...DOMAIN, ...nested(setting, value === 'true') })
})

Given('there is no config file', function () {
  // Nothing to do: each scenario starts with a config path that has no file at it.
})

Given(/^a config file containing (.+)$/, function (this: AmazonWorld, problem: string) {
  const config = INVALID_CONFIGS.get(problem)
  if (config === undefined) throw new Error(`No invalid config is defined for: ${problem}`)
  this.writeConfig(config)
})
