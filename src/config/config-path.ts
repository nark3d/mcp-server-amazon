import { join } from 'node:path'

const FOLDER = '.mcp-server-amazon'
const FILE = 'config.json'

type Environment = Readonly<Record<string, string | undefined>>

/** The config sits in the home folder unless MCP_AMAZON_CONFIG says otherwise. */
export function configPath(environment: Environment, homeFolder: string): string {
  return environment.MCP_AMAZON_CONFIG ?? join(homeFolder, FOLDER, FILE)
}
