import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'

/** A local stand-in for Amazon. In this slice it only counts the requests it gets. */
export class FakeAmazon {
  requestCount = 0
  private readonly server: Server = createServer((_, response) => {
    this.requestCount += 1
    response.writeHead(404).end()
  })

  async start(): Promise<string> {
    await new Promise<void>(resolve => this.server.listen(0, '127.0.0.1', resolve))
    const { port } = this.server.address() as AddressInfo
    return `http://127.0.0.1:${String(port)}`
  }

  async stop(): Promise<void> {
    await new Promise(resolve => this.server.close(resolve))
  }
}
