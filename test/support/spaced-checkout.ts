import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, rmSync, symlinkSync, unlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const SOURCES = ['src', 'package.json', 'tsconfig.json', 'tsconfig.build.json']
const COMPILER = join('node_modules', 'typescript', 'bin', 'tsc')

export class SpacedCheckout {
  readonly folder = mkdtempSync(join(tmpdir(), 'mcp amazon checkout '))

  constructor() {
    for (const name of SOURCES) cpSync(name, join(this.folder, name), { recursive: true })
    symlinkSync(resolve('node_modules'), this.linkedModules, 'junction')
  }

  get builtServer(): string {
    return join(this.folder, 'build', 'index.js')
  }

  build(): void {
    execFileSync(process.execPath, [join(this.folder, COMPILER), '-p', 'tsconfig.build.json'], { cwd: this.folder, stdio: 'pipe' })
  }

  remove(): void {
    unlinkSync(this.linkedModules)
    rmSync(this.folder, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 })
  }

  private get linkedModules(): string {
    return join(this.folder, 'node_modules')
  }
}
