import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { basketPage, ordersPage, productPage, robotCheckPage, searchPage, signInPage } from './fake-pages.js'

export interface SeenRequest {
  readonly method: string
  readonly path: string
  readonly userAgent: string
}

type Handler = (request: IncomingMessage, response: ServerResponse) => void

const SESSION_COOKIE = 'fake-session=1'

function send(html: string): Handler {
  return (_, response) => {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html)
  }
}

const notFound: Handler = (_, response) => {
  response.writeHead(404).end()
}

function routeOf(request: IncomingMessage): string {
  const path = new URL(String(request.url), 'http://fake').pathname
  return path.replace(/^\/dp\/.*/, '/dp')
}

export class FakeAmazon {
  readonly requests: SeenRequest[] = []
  seenText = ''
  typedCount = 0
  userIsReady = false
  sessionsAreValid = true
  cookieLifetime: 'persistent' | 'session' = 'persistent'
  answersWithRobotCheck = false
  basketQuantity = 1
  mostAtOnce = 0
  private waiting = 0
  private answerDelayMs = 0
  private origin: Promise<string> | undefined
  private readonly server: Server = createServer((request, response) => {
    this.handle(request, response)
  })

  private readonly routes: Readonly<Partial<Record<string, Handler>>> = {
    '/ap/signin': send(signInPage),
    '/gp/css/order-history': this.forAccount(send(ordersPage)),
    '/gp/cart/view.html': this.forAccount((request, response) => {
      send(basketPage(this.basketQuantity))(request, response)
    }),
    '/dp': send(productPage),
    '/s': send(searchPage),
    '/fake-sign-in': (_, response) => {
      response.writeHead(302, { 'set-cookie': this.sessionCookie(), location: '/gp/css/order-history' }).end()
    },
    '/fake-user-ready': (_, response) => response.end(String(this.userIsReady)),
    '/fake-add-to-basket': (_, response) => {
      this.basketQuantity += 1
      response.end()
    },
    '/fake-typed': (_, response) => {
      this.typedCount += 1
      response.end()
    },
  }

  get requestCount(): number {
    return this.requests.length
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

  private handle(request: IncomingMessage, response: ServerResponse): void {
    const path = routeOf(request)
    this.record(request, path)
    const handler = this.handlerFor(path)
    if (handler === notFound) handler(request, response)
    else this.answerLater(() => {
      handler(request, response)
    })
  }

  private handlerFor(path: string): Handler {
    return this.answersWithRobotCheck ? send(robotCheckPage) : (this.routes[path] ?? notFound)
  }

  private answerLater(answer: () => void): void {
    this.waiting += 1
    this.mostAtOnce = Math.max(this.mostAtOnce, this.waiting)
    setTimeout(() => {
      this.waiting -= 1
      answer()
    }, this.answerDelayMs)
  }

  holdEveryAnswerBackSoOverlappingCallsShow(): void {
    this.answerDelayMs = 400
  }

  private record(request: IncomingMessage, path: string): void {
    this.requests.push({ method: String(request.method), path, userAgent: String(request.headers['user-agent']) })
    this.seenText += `${String(request.url)}\n`
    request.on('data', (chunk: Buffer) => {
      this.seenText += chunk.toString()
    })
  }

  private sessionCookie(): string {
    const lifetime = this.cookieLifetime === 'persistent' ? '; Max-Age=3600' : ''
    return `${SESSION_COOKIE}; Path=/${lifetime}`
  }

  private hasSession(request: IncomingMessage): boolean {
    return this.sessionsAreValid && String(request.headers.cookie).includes(SESSION_COOKIE)
  }

  private forAccount(signedIn: Handler): Handler {
    return (request, response) => {
      if (this.hasSession(request)) signedIn(request, response)
      else response.writeHead(302, { location: '/ap/signin' }).end()
    }
  }
}
