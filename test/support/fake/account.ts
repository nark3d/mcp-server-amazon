import type { IncomingMessage } from 'node:http'
import { signInPage } from './account-pages.js'
import { send, type Handler, type Routes } from './http.js'

const SESSION_COOKIE = 'fake-session=1'

function hasAWindow(request: IncomingMessage): boolean {
  return !String(request.headers['user-agent']).includes('Headless')
}

export class Account {
  userIsReady = false
  sessionsAreValid = true
  cookieLifetime: 'persistent' | 'session' = 'persistent'
  windowless: 'welcome' | 'after-a-window' | 'never' = 'welcome'
  private wasSeenInAWindow = false

  readonly routes: Routes = {
    '/ap/signin': send(signInPage),
    '/fake-sign-in': ({ response }) => {
      response.writeHead(302, { 'set-cookie': this.sessionCookie(), location: '/gp/css/order-history' }).end()
    },
    '/fake-user-ready': ({ response }) => response.end(String(this.userIsReady)),
  }

  only(signedIn: Handler): Handler {
    return visit => {
      if (this.hasSession(visit.request) && this.isShownTo(visit.request)) signedIn(visit)
      else visit.response.writeHead(302, { location: '/ap/signin' }).end()
    }
  }

  private isShownTo(request: IncomingMessage): boolean {
    this.wasSeenInAWindow ||= hasAWindow(request)
    return hasAWindow(request) || this.letsWindowlessIn()
  }

  private letsWindowlessIn(): boolean {
    return this.windowless === 'welcome' || (this.windowless === 'after-a-window' && this.wasSeenInAWindow)
  }

  private sessionCookie(): string {
    const lifetime = this.cookieLifetime === 'persistent' ? '; Max-Age=3600' : ''
    return `${SESSION_COOKIE}; Path=/${lifetime}`
  }

  private hasSession(request: IncomingMessage): boolean {
    return this.sessionsAreValid && String(request.headers.cookie).includes(SESSION_COOKIE)
  }
}
