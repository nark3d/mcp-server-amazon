import { execFileSync } from 'node:child_process'
import { needsChangelogEntry } from './changelog-rule.js'

const DEFAULT_BASE = 'origin/main'

function changedFilesSince(base: string): string[] {
  const output = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' })
  return output.split('\n').filter(line => line.length > 0)
}

const base = process.argv[2] ?? DEFAULT_BASE
if (needsChangelogEntry(changedFilesSince(base))) {
  console.error('src/ changed and CHANGELOG.md did not. Say what changed and why in CHANGELOG.md.')
  process.exitCode = 1
}
