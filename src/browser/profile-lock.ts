import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { ToolError } from '../tools/tool-error.js'

export interface ProfileLock {
  release(): void
}

const IN_USE = 'The login window or another server is using the browser profile.'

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

function claim(file: string): void {
  rmSync(file, { force: true })
  try {
    writeFileSync(file, String(process.pid), { flag: 'wx' })
  } catch {
    throw new ToolError('profile-in-use', IN_USE)
  }
}

export function acquireProfileLock(profileDir: string): ProfileLock {
  const file = lockFile(profileDir)
  if (isHeldByAnother(file)) throw new ToolError('profile-in-use', IN_USE)
  mkdirSync(dirname(file), { recursive: true })
  claim(file)
  return {
    release: (): void => {
      rmSync(file, { force: true })
    },
  }
}
