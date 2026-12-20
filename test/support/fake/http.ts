import type { IncomingMessage, ServerResponse } from 'node:http'

export interface Visit {
  readonly url: URL
  readonly request: IncomingMessage
  readonly response: ServerResponse
}

export type Handler = (visit: Visit) => void
export type Routes = Readonly<Partial<Record<string, Handler>>>

const HTML = { 'content-type': 'text/html; charset=utf-8' }
const SERVICE_UNAVAILABLE = 503
const NOT_FOUND = 404

export function send(html: string, status = 200): Handler {
  return ({ response }) => {
    response.writeHead(status, HTML).end(html)
  }
}

export function sendJson(response: ServerResponse, value: unknown): void {
  response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(value))
}

export const done: Handler = ({ response }) => {
  response.end()
}

export const notFound: Handler = send('<html><body><h1>Page not found</h1></body></html>', NOT_FOUND)

export const serverError: Handler = send('<html><body><h1>Sorry, something went wrong</h1></body></html>', SERVICE_UNAVAILABLE)

export function parameter(url: URL, name: string): string {
  return url.searchParams.get(name) ?? ''
}
