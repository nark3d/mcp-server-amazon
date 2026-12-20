import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { CallToolResultSchema } from '@modelcontextprotocol/sdk/types.js'

type Arguments = Record<string, unknown>

function definedOnly(environment: NodeJS.ProcessEnv): Record<string, string> {
  const entries = Object.entries(environment).filter((entry): entry is [string, string] => entry[1] !== undefined)
  return Object.fromEntries(entries)
}

export async function connectToBuiltServer(): Promise<Client> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['build/index.js'],
    env: definedOnly(process.env),
    stderr: 'inherit',
  })
  const client = new Client({ name: 'live-smoke-test', version: '1.0.0' })
  await client.connect(transport)
  return client
}

export async function callTool(client: Client, name: string, args: Arguments): Promise<string> {
  const result = CallToolResultSchema.parse(await client.callTool({ name, arguments: args }))
  const text = result.content.map(part => (part.type === 'text' ? part.text : '')).join('')
  console.log(`\n> ${name} ${JSON.stringify(args)}\n${text}`)
  if (result.isError === true) throw new Error(`${name} failed: ${text}`)
  return text
}
