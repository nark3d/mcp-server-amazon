import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Readable } from 'node:stream'
import { After, setWorldConstructor, World } from '@cucumber/cucumber'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { getDefaultEnvironment, StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { CallToolResultSchema, type CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { FakeAmazon } from './fake-amazon.js'

export type CallOutcome = { kind: 'result'; result: CallToolResult } | { kind: 'rejected'; message: string }

/** One scenario's server, client, config file and stand-in Amazon. */
export class AmazonWorld extends World {
  readonly configFile = join(mkdtempSync(join(tmpdir(), 'mcp-amazon-')), 'config.json')
  readonly fakeAmazon = new FakeAmazon()
  serverLog = ''
  toolNames: string[] = []
  outcome: CallOutcome | undefined
  private client: Client | undefined

  writeConfig(config: object): void {
    writeFileSync(this.configFile, JSON.stringify(config))
  }

  async listTools(): Promise<void> {
    const client = await this.connected()
    const { tools } = await client.listTools()
    this.toolNames = tools.map(tool => tool.name)
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<void> {
    const client = await this.connected()
    this.outcome = await client.callTool({ name, arguments: args }).then(
      result => ({ kind: 'result' as const, result: CallToolResultSchema.parse(result) }),
      (error: unknown) => ({ kind: 'rejected' as const, message: String(error) }),
    )
  }

  async stop(): Promise<void> {
    await this.client?.close()
    await this.fakeAmazon.stop()
  }

  private async connected(): Promise<Client> {
    this.client ??= await this.startServer()
    return this.client
  }

  private async startServer(): Promise<Client> {
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: ['--import', 'tsx', 'src/index.ts'],
      env: { ...getDefaultEnvironment(), ...(await this.serverEnvironment()) },
      stderr: 'pipe',
    })
    this.collectLog(transport.stderr as Readable)
    const client = new Client({ name: 'behaviour-tests', version: '1.0.0' })
    await client.connect(transport)
    return client
  }

  private async serverEnvironment(): Promise<Record<string, string>> {
    return { MCP_AMAZON_CONFIG: this.configFile, MCP_AMAZON_TEST_ORIGIN: await this.fakeAmazon.start() }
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
