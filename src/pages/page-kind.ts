import * as cheerio from 'cheerio'

export type PageKind = 'robot-check' | 'signed-out' | 'signed-in' | 'other'

const ROBOT_CHECK = 'form[action*="validateCaptcha"], #captchacharacters'
const SIGN_IN_FORM = 'form[name="signIn"], #ap_email, #ap_email_login, #ap_password, #signInSubmit'
const ACCOUNT_GREETING = '#nav-link-accountList-nav-line-1'
const ASKS_TO_SIGN_IN = /sign\s*in/i

type Html = cheerio.CheerioAPI

function showsAccount($: Html): boolean {
  const greeting = $(ACCOUNT_GREETING).first().text().trim()
  return greeting !== '' && !ASKS_TO_SIGN_IN.test(greeting)
}

function has(selector: string): ($: Html) => boolean {
  return $ => $(selector).length > 0
}

const KINDS: readonly (readonly [PageKind, ($: Html) => boolean])[] = [
  ['robot-check', has(ROBOT_CHECK)],
  ['signed-out', has(SIGN_IN_FORM)],
  ['signed-in', showsAccount],
]

export function pageKind(html: string): PageKind {
  const $ = cheerio.load(html)
  return KINDS.find(([, matches]) => matches($))?.[0] ?? 'other'
}
