# Changelog

This is a fork of [rigwild/mcp-server-amazon](https://github.com/rigwild/mcp-server-amazon), taken at commit
[`eb8ff66`](https://github.com/rigwild/mcp-server-amazon/commit/eb8ff66). Everything below is what the fork has
changed since then and why. The reasoning behind the bigger decisions is in [`docs/adr/`](docs/adr) and the plan
is in [`docs/plan/`](docs/plan/0001-prickles-treatment.md).

The format follows [Keep a Changelog](https://keepachangelog.com). An entry marked **Breaking** needs an existing
user to do something.

## Unreleased

### Added

- Lint, typecheck, unit tests and build run on every pull request, on Windows and Linux.
  Why: the project had no checks at all, so nothing stopped a change from breaking it.
- ESLint with the [prickles.org](https://prickles.org) limits set as errors: short functions, small files, no
  `any`, no import cycles. The original source is exempt by name until it is rewritten.
  Why: a warning gets ignored. An error doesn't.
- A check that fails a pull request which changes `src/` and leaves this file alone.
  Why: a changelog that depends on someone remembering goes out of date.

### Changed

- **Breaking.** The project uses pnpm only. Run `pnpm install` where the README said `npm install -D`.
  Why: two lockfiles were committed and they could disagree about what gets installed.
- The build no longer runs `chmod` and the clean script no longer runs `rm`.
  Why: neither exists on Windows, so the project could not be built there.

### Removed

- `claude_desktop_config.json` and `mcp-server-amazon.log`.
  Why: both were symlinks into one macOS user's home folder and were broken on every other machine.
- `.claude/settings.local.json`.
  Why: it is one person's local tool settings and does not belong in the repository.
