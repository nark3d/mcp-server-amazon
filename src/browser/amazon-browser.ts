import { ToolError, type ToolErrorCode } from '../tools/tool-error.js'
import type { RenewSession } from './renew-session.js'
import type { BrowserSession } from './session.js'
import { Tab, type Manners } from './tab.js'
import { isSignedOut } from './visit.js'

type Work<T> = (tab: Tab) => Promise<T>

const NEEDS_THE_LOGIN_WINDOW: readonly ToolErrorCode[] = ['signed-out', 'robot-check']
const ONLY_THE_ACCOUNT_HOLDER_CAN_SIGN_IN =
  'Amazon is asking for a sign-in, and the server could not get the account shown in a window of its own on the ' +
  'same session either. Run the login command (`pnpm run login`), sign in in the window that opens and try again.'
const THE_SESSION_IS_GOOD =
  'Amazon shows the account in a window on this session, yet twice asked the server to sign in for this page. ' +
  'The session is good, so the login command is not needed. Try again in a few minutes.'

function needsTheLoginWindow(error: unknown): boolean {
  return error instanceof ToolError && NEEDS_THE_LOGIN_WINDOW.includes(error.code)
}

function refusedAgain(error: unknown): never {
  throw isSignedOut(error) ? new ToolError('signed-out', THE_SESSION_IS_GOOD) : error
}

export class AmazonBrowser {
  constructor(
    private readonly session: BrowserSession,
    private readonly manners: Manners,
    private readonly renew: RenewSession,
  ) {}

  use<T>(work: Work<T>): Promise<T> {
    return this.attempt(work).catch((error: unknown) => this.renewThenDoAgain(error, work))
  }

  read(url: string, readySelector: string): Promise<string> {
    return this.use(tab => tab.read(url, readySelector))
  }

  show(url: string): Promise<string> {
    return this.session.show(url)
  }

  close(): Promise<void> {
    return this.session.close()
  }

  private attempt<T>(work: Work<T>): Promise<T> {
    return this.session
      .withPage(page => work(new Tab(page, this.manners)))
      .catch((error: unknown) => this.freeTheProfileIfNeeded(error))
  }

  private async renewThenDoAgain<T>(error: unknown, work: Work<T>): Promise<T> {
    if (!isSignedOut(error)) throw error
    if (!(await this.renew())) throw new ToolError('signed-out', ONLY_THE_ACCOUNT_HOLDER_CAN_SIGN_IN)
    return this.attempt(work).catch(refusedAgain)
  }

  private async freeTheProfileIfNeeded(error: unknown): Promise<never> {
    if (needsTheLoginWindow(error)) await this.session.close()
    throw error
  }
}
