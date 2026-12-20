import { homedir } from 'node:os'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { closeOnExit } from './browser/close-on-exit.js'
import { sharedSession } from './browser/shared-session.js'
import { configPath } from './config/config-path.js'
import { loadConfig } from './config/load-config.js'
import { orderingNotice } from './tools/ordering-notice.js'
import { registerTools } from './tools/register-tools.js'

const configResult = loadConfig(configPath(process.env, homedir()))
const server = new McpServer({ name: 'amazon', version: '1.0.0' })
registerTools(server, configResult, process.env)

const notice = orderingNotice(configResult)
if (notice !== undefined) console.error(notice)

closeOnExit(() => sharedSession().close())

await server.connect(new StdioServerTransport())
console.error('[INFO] Amazon MCP server running on stdio')
