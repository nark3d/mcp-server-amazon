import { describe, expect, it } from 'vitest'
import { pageKind } from './page-kind.js'

const greeting = (text: string): string => `<span id="nav-link-accountList-nav-line-1">${text}</span>`

describe('pageKind', () => {
  it.each([
    ['a sign-in form', '<form name="signIn"><input id="ap_email"><input id="signInSubmit"></form>'],
    ['the password step', '<input id="ap_password" type="password">'],
    ['the newer email field', '<input id="ap_email_login">'],
  ])('reads %s as signed out', (_, html) => {
    expect(pageKind(html)).toBe('signed-out')
  })

  it.each([
    ['a CAPTCHA form', '<form action="/errors/validateCaptcha"><input id="captchacharacters"></form>'],
    ['a continue-shopping check', '<form method="get" action="/errors/validateCaptcha"><button>Go</button></form>'],
  ])('reads %s as a robot check', (_, html) => {
    expect(pageKind(html)).toBe('robot-check')
  })

  it('reads a robot check as a robot check even when the header offers sign-in', () => {
    expect(pageKind(`${greeting('Hello, sign in')}<input id="captchacharacters">`)).toBe('robot-check')
  })

  it('reads a page greeting an account by name as signed in', () => {
    expect(pageKind(greeting('Hello, Sam'))).toBe('signed-in')
  })

  it('reads a page whose header offers sign-in as neither', () => {
    expect(pageKind(greeting('Hello, sign in'))).toBe('other')
  })

  it('reads any other page as other', () => {
    expect(pageKind('<div class="s-search-results"></div>')).toBe('other')
  })
})
