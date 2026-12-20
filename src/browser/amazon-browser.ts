import type { BrowserSession } from './session.js'
import { Tab, type Manners } from './tab.js'

export class AmazonBrowser {
  constructor(
    private readonly session: BrowserSession,
    private readonly manners: Manners,
  ) {}

  use<T>(work: (tab: Tab) => Promise<T>): Promise<T> {
    return this.session.withPage(page => work(new Tab(page, this.manners)))
  }

  read(url: string, readySelector: string): Promise<string> {
    return this.use(tab => tab.read(url, readySelector))
  }

  close(): Promise<void> {
    return this.session.close()
  }
}
