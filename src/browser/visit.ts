import type { Page } from 'puppeteer'
import { pageKind, type PageKind } from '../pages/page-kind.js'
import { ToolError } from '../tools/tool-error.js'

const SIGNED_OUT =
  'Amazon is asking for a sign-in. Run the login command (`pnpm run login`), ' +
  'sign in in the window that opens and try again.'
const ROBOT_CHECK =
  'Amazon answered with a robot check. The server does not answer robot checks. Run the login command ' +
  '(`pnpm run login`), open Amazon in the login window, complete the check there and try again.'

const REFUSALS: Partial<Record<PageKind, ToolError>> = {
  'signed-out': new ToolError('signed-out', SIGNED_OUT),
  'robot-check': new ToolError('robot-check', ROBOT_CHECK),
}

export function isSignedOut(error: unknown): boolean {
  return error instanceof ToolError && error.code === 'signed-out'
}

export function refuseUnusable(kind: PageKind): void {
  const refusal = REFUSALS[kind]
  if (refusal !== undefined) throw refusal
}

export async function visit(page: Page, url: string): Promise<void> {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  refuseUnusable(pageKind(await page.content()))
}
