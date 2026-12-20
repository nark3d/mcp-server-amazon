import { createServer, type IncomingMessage, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { Account } from './fake/account.js'
import { Catalogue } from './fake/catalogue.js'
import { Faults } from './fake/faults.js'
import { done, notFound, type Handler, type Routes, type Visit } from './fake/http.js'
import { shopRoutes } from './fake/shop-routes.js'
import { Shop } from './fake/shop.js'

export interface SeenRequest {
  readonly method: string
  readonly path: string
  readonly url: string
  readonly host: string
  readonly userAgent: string
  readonly at: number
}

const UNASKED_BROWSER_REQUESTS = new Set(['/favicon.ico'])
const INTERNAL = '/fake-'

function routeOf(url: URL): string {
  return url.pathname.replace(/^\/dp\/.*/, '/dp').replace(/^\/checkout\/p\/[^/]+\//, '/checkout/p/')
}

export class FakeAmazon {
  readonly requests: SeenRequest[] = []
  readonly shop = new Shop()
  readonly account = new Account()
  readonly catalogue = new Catalogue()
  readonly faults = new Faults()
  seenText = ''
  typedCount = 0
  clickedCount = 0
  mostAtOnce = 0
  private waiting = 0
  private origin: Promise<string> | undefined
  private readonly server: Server = createServer((request, response) => {
    this.handle({ url: new URL(String(request.url), 'http://fake'), request, response })
  })

  private readonly routes: Routes = {
    ...this.account.routes,
    ...this.catalogue.routes(handler => this.account.only(handler)),
    ...shopRoutes(this.shop, this.faults, handler => this.account.only(handler)),
    '/fake-typed': visit => {
      this.typedCount += 1
      done(visit)
    },
    '/fake-clicked': visit => {
      this.clickedCount += 1
      done(visit)
    },
  }

  get requestCount(): number {
    return this.requests.length
  }

  get pageRequests(): SeenRequest[] {
    return this.requests.filter(request => !request.path.startsWith(INTERNAL))
  }

  start(): Promise<string> {
    this.origin ??= this.listen()
    return this.origin
  }

  async stop(): Promise<void> {
    this.server.closeAllConnections()
    await new Promise(resolve => this.server.close(resolve))
  }

  forget(): void {
    this.requests.length = 0
    this.typedCount = 0
    this.seenText = ''
  }

  sawPath(path: string): boolean {
    return this.requests.some(request => request.path === path)
  }

  private async listen(): Promise<string> {
    await new Promise<void>(resolve => this.server.listen(0, '127.0.0.1', resolve))
    const { port } = this.server.address() as AddressInfo
    return `http://127.0.0.1:${String(port)}`
  }

  private handle(visit: Visit): void {
    const path = routeOf(visit.url)
    if (UNASKED_BROWSER_REQUESTS.has(path)) return void visit.response.writeHead(204).end()
    this.record(visit.request, path)
    const handler = this.handlerFor(path)
    this.answerLater(() => {
      handler(visit)
    })
  }

  private handlerFor(path: string): Handler {
    const usual = this.routes[path] ?? notFound
    return path.startsWith(INTERNAL) ? usual : this.faults.answerOr(usual)
  }

  private answerLater(answer: () => void): void {
    this.waiting += 1
    this.mostAtOnce = Math.max(this.mostAtOnce, this.waiting)
    setTimeout(() => {
      this.waiting -= 1
      answer()
    }, this.faults.answerDelayMs)
  }

  private record(request: IncomingMessage, path: string): void {
    const { method, url, headers } = request
    this.requests.push({
      method: String(method),
      path,
      url: String(url),
      host: String(headers.host),
      userAgent: String(headers['user-agent']),
      at: Date.now(),
    })
    this.seenText += `${String(url)}\n`
    request.on('data', (chunk: Buffer) => {
      this.seenText += chunk.toString()
    })
  }
}
