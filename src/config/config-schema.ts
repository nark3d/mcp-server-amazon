import { z } from 'zod'

/** amazon.com, amazon.co.uk, amazon.de and so on. Nothing else. */
const AMAZON_DOMAIN = /^amazon\.[a-z]{2,3}(\.[a-z]{2})?$/

const off = z.boolean().default(false)
const on = z.boolean().default(true)

export const configSchema = z
  .object({
    domain: z.string().regex(AMAZON_DOMAIN, 'must be an Amazon marketplace such as amazon.co.uk'),
    ordering: z.object({ enabled: off }).strict().default({}),
    basket: z.object({ allowClear: off }).strict().default({}),
    orders: z.object({ enabled: on, includeDeliveryAddress: off }).strict().default({}),
    diagnostics: z.object({ savePages: off }).strict().default({}),
  })
  .strict()

export type Config = z.infer<typeof configSchema>

export type ConfigResult = { ok: true; config: Config } | { ok: false; problem: string }
