import type { LaunchOptions } from 'puppeteer'

export type WindowMode = 'headless' | 'visible'

export function launchOptions(profileDir: string, mode: WindowMode): LaunchOptions {
  return {
    userDataDir: profileDir,
    headless: mode === 'headless',
    pipe: true,
    defaultViewport: null,
  }
}
