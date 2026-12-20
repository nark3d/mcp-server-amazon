import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { ToolError } from '../tools/tool-error.js'

export interface ProfileLock {
  release(): void
}

const IN_USE = 'The login window or another server is using the browser profile.'
const LOOK_AGAIN_MS = 250

function lockFile(profileDir: string): string {
  return join(dirname(profileDir), 'profile.lock')
}

function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM'
  }
}

function holder(file: string): number | undefined {
  try {
    return Number(readFileSync(file, 'utf8'))
  } catch {
    return undefined
  }
}

function isLivePid(pid: number): boolean {
  return Number.isInteger(pid) && pid > 0 && isRunning(pid)
}

function isHeldByAnother(file: string): boolean {
  const pid = holder(file)
  return pid !== undefined && pid !== process.pid && isLivePid(pid)
}

function writeOwnLock(file: string): void {
  try {
    writeFileSync(file, String(process.pid), { flag: 'wx' })
  } catch {
    throw new ToolError('profile-in-use', IN_USE)
  }
}

function takeOverALockNobodyHolds(file: string): void {
  if (isHeldByAnother(file)) throw new ToolError('profile-in-use', IN_USE)
  rmSync(file, { force: true })
  writeOwnLock(file)
}

export function acquireProfileLock(profileDir: string): ProfileLock {
  const file = lockFile(profileDir)
  mkdirSync(dirname(file), { recursive: true })
  takeOverALockNobodyHolds(file)
  return {
    release: (): void => {
      rmSync(file, { force: true })
    },
  }
}

function isStillWorthWaiting(error: unknown, deadline: number): boolean {
  return error instanceof ToolError && error.code === 'profile-in-use' && Date.now() < deadline
}

async function lockBefore(profileDir: string, deadline: number): Promise<ProfileLock> {
  try {
    return acquireProfileLock(profileDir)
  } catch (error) {
    if (!isStillWorthWaiting(error, deadline)) throw error
    await sleep(LOOK_AGAIN_MS)
    return lockBefore(profileDir, deadline)
  }
}

export function waitForProfileLock(profileDir: string, patienceMs: number): Promise<ProfileLock> {
  return lockBefore(profileDir, Date.now() + patienceMs)
}
