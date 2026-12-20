import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { acquireProfileLock } from './profile-lock.js'

function newProfileDir(): string {
  return join(mkdtempSync(join(tmpdir(), 'mcp-amazon-lock-')), 'profile')
}

function lockFileOf(profileDir: string): string {
  return join(profileDir, '..', 'profile.lock')
}

function pidOfAProcessThatHasGone(): number {
  return spawnSync(process.execPath, ['-e', '']).pid
}

describe('acquireProfileLock', () => {
  it('writes a lock beside the profile and removes it on release', () => {
    const profileDir = newProfileDir()
    const lock = acquireProfileLock(profileDir)
    expect(existsSync(lockFileOf(profileDir))).toBe(true)
    lock.release()
    expect(existsSync(lockFileOf(profileDir))).toBe(false)
  })

  it('refuses while another running process holds the lock', () => {
    const profileDir = newProfileDir()
    writeFileSync(lockFileOf(profileDir), String(process.ppid))
    expect(() => acquireProfileLock(profileDir)).toThrow(
      expect.objectContaining({
        code: 'profile-in-use',
        message: 'The login window or another server is using the browser profile.',
      }),
    )
  })

  it('takes over a lock left by a process that has gone', () => {
    const profileDir = newProfileDir()
    writeFileSync(lockFileOf(profileDir), String(pidOfAProcessThatHasGone()))
    expect(() => acquireProfileLock(profileDir)).not.toThrow()
  })

  it('takes over a lock that holds no process id', () => {
    const profileDir = newProfileDir()
    writeFileSync(lockFileOf(profileDir), 'not a number')
    expect(() => acquireProfileLock(profileDir)).not.toThrow()
  })
})
