const SECONDS = /^\d+$/
const HTTP_DATE = /^[A-Za-z]{3}, /

function fromDate(header: string, now: number): number | undefined {
  const at = HTTP_DATE.test(header) ? Date.parse(header) : Number.NaN
  return Number.isNaN(at) ? undefined : Math.max(0, at - now)
}


export function retryAfterMs(header: string | undefined, now: number): number | undefined {
  if (header === undefined) return undefined
  return SECONDS.test(header) ? Number(header) * 1000 : fromDate(header, now)
}
