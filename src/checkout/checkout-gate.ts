import { mayPass, type CheckoutAccess } from './checkout-rules.js'

export class CheckoutGate {
  access: CheckoutAccess = 'none'
  readonly refused: string[] = []

  lets(url: string): boolean {
    const passes = mayPass(url, this.access)
    if (!passes) this.refused.push(url)
    return passes
  }

  async during<T>(access: CheckoutAccess, work: () => Promise<T>): Promise<T> {
    this.access = access
    try {
      return await work()
    } finally {
      this.access = 'none'
    }
  }
}
