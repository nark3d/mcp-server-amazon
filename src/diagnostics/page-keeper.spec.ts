import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { diagnosticsDir, pageKeeper } from './page-keeper.js'

const NOON = new Date('2026-12-20T12:00:00.000Z')
const ORDERS = 'https://www.amazon.co.uk/gp/css/order-history?ref=test'

describe('pageKeeper', () => {
  let home = ''

  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), 'page-keeper-'))
  })

  afterEach(() => {
    rmSync(home, { recursive: true, force: true })
  })

  it('puts the diagnostics folder beside the config file', () => {
    expect(diagnosticsDir(join(home, 'config.json'))).toBe(join(home, 'diagnostics'))
  })

  it('writes nothing when page saving is off', () => {
    const folder = join(home, 'diagnostics')
    pageKeeper(false, folder)(ORDERS, '<html></html>')
    expect(existsSync(folder)).toBe(false)
  })

  it('saves the page under the time and the path of its address', () => {
    const folder = join(home, 'diagnostics')
    pageKeeper(true, folder, () => NOON)(ORDERS, '<html>orders</html>')
    expect(readdirSync(folder)).toEqual(['2026-12-20T12-00-00-000Z-gp-css-order-history.html'])
    expect(readFileSync(join(folder, readdirSync(folder)[0]), 'utf8')).toBe('<html>orders</html>')
  })

  it('leaves the search term and anything else in the query out of the file name', () => {
    const folder = join(home, 'diagnostics')
    pageKeeper(true, folder, () => NOON)('https://www.amazon.co.uk/s?k=a+private+search', '<html></html>')
    expect(readdirSync(folder)).toEqual(['2026-12-20T12-00-00-000Z-s.html'])
  })
})
