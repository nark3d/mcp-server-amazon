const CHANGELOG = 'CHANGELOG.md'
const SOURCE_FOLDER = 'src/'

export function needsChangelogEntry(changedFiles: readonly string[]): boolean {
  const touchesSource = changedFiles.some(file => file.startsWith(SOURCE_FOLDER))
  return touchesSource && !changedFiles.includes(CHANGELOG)
}
