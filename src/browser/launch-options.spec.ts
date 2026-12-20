import { describe, expect, it } from 'vitest'
import { launchOptions } from './launch-options.js'

describe('launchOptions', () => {
  it('starts the server browser headless on the profile, over a pipe', () => {
    expect(launchOptions('/profile', 'headless')).toEqual({
      userDataDir: '/profile',
      headless: true,
      pipe: true,
      defaultViewport: null,
    })
  })

  it('differs for the login window only in showing the window', () => {
    const login = launchOptions('/profile', 'visible')
    expect(login.headless).toBe(false)
    expect({ ...login, headless: true }).toEqual(launchOptions('/profile', 'headless'))
  })

  it('adds no browser flags and removes none of the defaults', () => {
    const options = launchOptions('/profile', 'headless')
    expect(options).not.toHaveProperty('args')
    expect(options).not.toHaveProperty('ignoreDefaultArgs')
  })
})
