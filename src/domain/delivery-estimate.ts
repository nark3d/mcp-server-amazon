import { latestArrival } from './delivery-date.js'

export interface DeliveryEstimate {
  readonly text: string
  readonly latestArrival: string
}

export function estimateFrom(read: string | undefined, today: Date): DeliveryEstimate | null {
  const text = read ?? ''
  const latest = latestArrival(text, today)
  return latest === null ? null : { text, latestArrival: latest }
}
