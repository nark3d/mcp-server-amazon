export interface StartedBrowser {
  readonly pid: number
  readonly args: readonly string[]
}

const STARTED = /Browser started\. pid=(\d+) args=(\[.*\])/g

export function startedBrowsers(serverLog: string): StartedBrowser[] {
  return [...serverLog.matchAll(STARTED)].map(([, pid, args]) => ({
    pid: Number(pid),
    args: JSON.parse(args) as string[],
  }))
}

export function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}
