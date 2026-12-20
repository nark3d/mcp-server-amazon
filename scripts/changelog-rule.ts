const CHANGELOG = 'CHANGELOG.md'
const SOURCE_FOLDER = 'src/'

/** A change to the source has to come with a changelog entry. */
export function needsChangelogEntry(changedFiles: readonly string[]): boolean {
  const touchesSource = changedFiles.some(file => file.startsWith(SOURCE_FOLDER))
  return touchesSource && !changedFiles.includes(CHANGELOG)
}
