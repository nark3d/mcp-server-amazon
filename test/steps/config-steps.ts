import { Given } from '@cucumber/cucumber'
import type { AmazonWorld } from '../support/world.js'

const DOMAIN = { domain: 'amazon.co.uk' }

const INVALID_CONFIGS = new Map<string, object>([
  ['no domain', {}],
  ['domain "example.com"', { domain: 'example.com' }],
  ['an unknown key "ordering.enable"', { ...DOMAIN, ordering: { enable: true } }],
  ['ordering.enabled set to "yes"', { ...DOMAIN, ordering: { enabled: 'yes' } }],
])

function nested(path: string, value: unknown): object {
  return path
    .split('.')
    .reverse()
    .reduce<unknown>((inner, key) => ({ [key]: inner }), value) as object
}

Given('a config file with domain {string} and no other settings', function (this: AmazonWorld, domain: string) {
  this.writeConfig({ domain })
})

Given('a config file with domain {string}', function (this: AmazonWorld, domain: string) {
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

Given('a config file that allows gift options and delivery addresses', function (this: AmazonWorld) {
  this.writeConfig({ ...DOMAIN, basket: { allowGiftOptions: true, allowDeliveryAddresses: true } })
})

Given('there is no config file', function () {
  
})

Given(/^a config file containing (.+)$/, function (this: AmazonWorld, problem: string) {
  const config = INVALID_CONFIGS.get(problem)
  if (config === undefined) throw new Error(`No invalid config is defined for: ${problem}`)
  this.writeConfig(config)
})
