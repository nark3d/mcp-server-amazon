import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { Readable } from 'node:stream'
import { After, setDefaultTimeout, setWorldConstructor, World } from '@cucumber/cucumber'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { getDefaultEnvironment, StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { CallToolResultSchema, type CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { isRunning, startedBrowsers } from './browser-log.js'
import { eventually } from './eventually.js'
import { FakeAmazon } from './fake-amazon.js'
import { LoginRun } from './login-run.js'
import type { SpacedCheckout } from './spaced-checkout.js'

export type CallOutcome = { kind: 'result'; result: CallToolResult } | { kind: 'rejected'; message: string }

const LONG_ENOUGH_TO_START_A_REAL_BROWSER_MS = 60_000
const NEEDED_TO_SHOW_A_WINDOW = ['DISPLAY', 'XAUTHORITY', 'WAYLAND_DISPLAY', 'XDG_RUNTIME_DIR']

function displayEnvironment(): Record<string, string> {
  const held = NEEDED_TO_SHOW_A_WINDOW.flatMap(name => {
    const value = process.env[name]
    return value === undefined ? [] : [[name, value]]
  })
  return Object.fromEntries(held) as Record<string, string>
}

setDefaultTimeout(LONG_ENOUGH_TO_START_A_REAL_BROWSER_MS)

export class AmazonWorld extends World {
  readonly configFile = join(mkdtempSync(join(tmpdir(), 'mcp-amazon-')), 'config.json')
  readonly profileDir = join(dirname(this.configFile), 'profile')
  readonly fakeAmazon = new FakeAmazon()
  readonly environment: Record<string, string> = {}
  serverLog = ''
  pointsAtStandIn = true
  toolNames: string[] = []
  outcome: CallOutcome | undefined
  outcomes: CallOutcome[] = []
  login: LoginRun | undefined
  repoBefore: string[] = []
  basketBefore = ''
  checkout: SpacedCheckout | undefined
  serverArguments = ['--import', 'tsx', 'src/index.ts']
  private client: Promise<Client> | undefined

  writeConfig(config: object): void {
    writeFileSync(this.configFile, JSON.stringify(config))
  }

  ensureConfig(): void {
    if (!existsSync(this.configFile)) this.writeConfig({ domain: 'amazon.co.uk' })
  }

  async listTools(): Promise<void> {
    const client = await this.connected()
    const { tools } = await client.listTools()
    this.toolNames = tools.map(tool => tool.name)
  }

  async call(name: string, args: Record<string, unknown>): Promise<CallOutcome> {
    const client = await this.connected()
    return client.callTool({ name, arguments: args }).then(
      result => ({ kind: 'result' as const, result: CallToolResultSchema.parse(result) }),
      (error: unknown) => ({ kind: 'rejected' as const, message: String(error) }),
    )
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<void> {
    this.basketBefore = this.fakeAmazon.shop.snapshot()
    this.outcome = await this.call(name, args)
  }

  async runLogin(): Promise<void> {
    this.login = new LoginRun(await this.serverEnvironment())
  }

  async stop(): Promise<void> {
    await this.stopProcesses()
    const browsersGone = await eventually(() => !startedBrowsers(this.serverLog).some(({ pid }) => isRunning(pid)))
    await this.fakeAmazon.stop()
    rmSync(dirname(this.configFile), { recursive: true, force: true, maxRetries: 20, retryDelay: 200 })
    this.checkout?.remove()
    if (!browsersGone) throw new Error('The server left a browser running after its client went away.')
  }

  private async stopProcesses(): Promise<void> {
    await (await this.client)?.close()
    this.login?.stop()
  }

  async serverEnvironment(): Promise<Record<string, string>> {
    const origin = await this.fakeAmazon.start()
    const standIn: Record<string, string> = this.pointsAtStandIn ? { MCP_AMAZON_TEST_ORIGIN: origin } : {}
    return { ...this.environment, ...standIn, MCP_AMAZON_CONFIG: this.configFile }
  }

  private connected(): Promise<Client> {
    this.client ??= this.startServer()
    return this.client
  }

  private async startServer(): Promise<Client> {
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: this.serverArguments,
      env: { ...getDefaultEnvironment(), ...displayEnvironment(), ...(await this.serverEnvironment()) },
      stderr: 'pipe',
    })
    this.collectLog(transport.stderr as Readable)
    const client = new Client({ name: 'behaviour-tests', version: '1.0.0' })
    await client.connect(transport)
    return client
  }

  private collectLog(stderr: Readable): void {
    stderr.on('data', (chunk: Buffer) => {
      this.serverLog += chunk.toString()
    })
  }
}

setWorldConstructor(AmazonWorld)

After(async function (this: AmazonWorld) {
  await this.stop()
})
