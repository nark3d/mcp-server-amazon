import { ToolError, type ToolErrorCode } from '../tools/tool-error.js'
import type { BrowserSession } from './session.js'
import { Tab, type Manners } from './tab.js'

const NEEDS_THE_LOGIN_WINDOW: readonly ToolErrorCode[] = ['signed-out', 'robot-check']

function needsTheLoginWindow(error: unknown): boolean {
  return error instanceof ToolError && NEEDS_THE_LOGIN_WINDOW.includes(error.code)
}

export class AmazonBrowser {
  constructor(
    private readonly session: BrowserSession,
    private readonly manners: Manners,
  ) {}

  use<T>(work: (tab: Tab) => Promise<T>): Promise<T> {
    return this.session
      .withPage(page => work(new Tab(page, this.manners)))
      .catch((error: unknown) => this.freeTheProfileIfNeeded(error))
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

  private async freeTheProfileIfNeeded(error: unknown): Promise<never> {
    if (needsTheLoginWindow(error)) await this.session.close()
    throw error
  }
}
