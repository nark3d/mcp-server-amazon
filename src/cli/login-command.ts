import { amazonOrigin } from '../config/amazon-origin.js'
import { configPath } from '../config/config-path.js'
import { loadConfig } from '../config/load-config.js'
import { profileDir } from '../config/profile-dir.js'
import { ToolError } from '../tools/tool-error.js'
import { signIn } from './sign-in.js'
import type { LoginOutcome } from './wait-for-sign-in.js'

type Environment = Readonly<Record<string, string | undefined>>
type Report = readonly [exitCode: number, message: string]

const REPORTS: Readonly<Record<LoginOutcome, Report>> = {
  'signed-in': [0, 'Signed in. The window has been closed and the server will use this session.'],
  'window-closed': [1, 'The window was closed before a signed-in account showed. The login command can be run again.'],
  'timed-out': [1, 'No signed-in account showed within 15 minutes. The login command can be run again.'],
}

const IN_USE_ADVICE =
  'A server keeps the profile for five minutes after its last call. Wait five minutes without using the Amazon tools, ' +
  'or close the session that used them, then run the login command again.'

function failure(error: unknown): Report {
  const message = error instanceof Error ? error.message : String(error)
  return [1, error instanceof ToolError ? `${message} ${IN_USE_ADVICE}` : message]
}

async function attempt(configFile: string, environment: Environment): Promise<Report> {
  const configResult = loadConfig(configFile)
  if (!configResult.ok) return [1, configResult.problem]
  const origin = amazonOrigin(configResult.config.domain, environment)
  console.error(`Opening a browser window on ${origin}. Sign in there. This command types nothing.`)
  return REPORTS[await signIn({ origin, profileDir: profileDir(configFile) })]
}

export async function loginCommand(environment: Environment, homeFolder: string): Promise<number> {
  const [exitCode, message] = await attempt(configPath(environment, homeFolder), environment).catch(failure)
  console.error(message)
  return exitCode
}
