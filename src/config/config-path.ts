import { join } from 'node:path'

const FOLDER = '.mcp-server-amazon'
const FILE = 'config.json'

type Environment = Readonly<Record<string, string | undefined>>

export function configPath(environment: Environment, homeFolder: string): string {
  return environment.MCP_AMAZON_CONFIG ?? join(homeFolder, FOLDER, FILE)
}
