import { homedir } from 'node:os'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { closeOnExit } from './browser/close-on-exit.js'
import { sessionSettings } from './browser/session-settings.js'
import { BrowserSession } from './browser/session.js'
import { configPath } from './config/config-path.js'
import { loadConfig } from './config/load-config.js'
import { serverVersion } from './server-version.js'
import { orderingNotice } from './tools/ordering-notice.js'
import { registerTools } from './tools/register-tools.js'
import { siteFor } from './tools/site.js'

const configResult = loadConfig(configPath(process.env, homedir()))
const session = new BrowserSession(sessionSettings(process.env, homedir()))
const server = new McpServer({ name: 'amazon', version: serverVersion() })
const siteResult = siteFor(configResult, process.env, session)
registerTools(server, siteResult)
if (siteResult.ok) console.error(`[INFO] Pages are opened on ${siteResult.site.origin}`)

const notice = orderingNotice(configResult)
if (notice !== undefined) console.error(notice)

closeOnExit(() => session.close())

await server.connect(new StdioServerTransport())
console.error('[INFO] Amazon MCP server running on stdio')
