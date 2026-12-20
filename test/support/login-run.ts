import { spawn, type ChildProcess } from 'node:child_process'

export class LoginRun {
  output = ''
  exitCode: number | null | undefined
  readonly finished: Promise<number | null>
  private readonly child: ChildProcess

  constructor(environment: Record<string, string>) {
    this.child = spawn(process.execPath, ['--import', 'tsx', 'src/cli/login.ts'], {
      env: { ...process.env, ...environment },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    this.child.stderr?.on('data', (chunk: Buffer) => (this.output += chunk.toString()))
    this.child.stdout?.on('data', (chunk: Buffer) => (this.output += chunk.toString()))
    this.finished = new Promise(resolve => this.child.once('exit', resolve))
    void this.finished.then(code => (this.exitCode = code))
  }

  get isRunning(): boolean {
    return this.exitCode === undefined
  }

  stop(): void {
    if (this.isRunning) this.child.kill()
  }
}
