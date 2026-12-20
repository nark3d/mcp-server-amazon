export function closeOnExit(close: () => Promise<void>): void {
  const stop = (): void => {
    void close().finally(() => process.exit(0))
  }
  process.stdin.once('end', stop)
  process.stdin.once('close', stop)
  process.once('SIGTERM', stop)
  process.once('SIGINT', stop)
}
