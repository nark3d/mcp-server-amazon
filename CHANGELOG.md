# Changelog

This is a fork of [rigwild/mcp-server-amazon](https://github.com/rigwild/mcp-server-amazon), taken at commit
[`eb8ff66`](https://github.com/rigwild/mcp-server-amazon/commit/eb8ff66). Everything below is what the fork has
changed since then and why. The reasoning behind the bigger decisions is in [`docs/adr/`](docs/adr) and the plan
is in [`docs/plan/`](docs/plan/0001-prickles-treatment.md).

The format follows [Keep a Changelog](https://keepachangelog.com). An entry marked **Breaking** needs an existing
user to do something.

## Unreleased

### Security

- `perform-purchase` is deleted. It bought nothing and always answered "Purchase confirmed!".
  Why: an assistant would tell its user an order had been placed when it hadn't.
  See [decision record 1](docs/adr/0001-ordering-is-a-switch-and-no-checkout-is-built.md).
- The server no longer saves every page it reads into `mocks/`.
  Why: that included the order history, with delivery names and addresses, written into the repository folder.
- A failed tool call is now an MCP error.
  Why: failures came back as ordinary text, so a client could not tell one from a success.

### Added

- A config file, `~/.mcp-server-amazon/config.json`, checked when the server starts. Unknown settings are refused.
  Why: the settings were constants in the source, and a typo in a safety switch should be an error.
  See [decision record 2](docs/adr/0002-settings-come-from-a-config-file.md).
- Behaviour tests that start the real server and talk to it as an MCP client, written in Gherkin in `features/`.
  Why: the only tests were scripts that called live Amazon and printed ticks.
- A lint rule that fails on any comment in the code. The comments the fork had added are gone.
  Why: a comment says what the name should have said, and it goes stale when the code changes.
- Lint, typecheck, unit tests and build run on every pull request, on Windows and Linux.
  Why: the project had no checks at all, so nothing stopped a change from breaking it.
- ESLint with the [prickles.org](https://prickles.org) limits set as errors: short functions, small files, no
  `any`, no import cycles. The original source is exempt by name until it is rewritten.
  Why: a warning gets ignored. An error doesn't.
- A check that fails a pull request which changes `src/` and leaves this file alone.
  Why: a changelog that depends on someone remembering goes out of date.

### Changed

- **Breaking.** The server needs a config file with at least `{ "domain": "amazon.co.uk" }`. Until it exists every tool replies with the path to create.
  Why: the marketplace was guessed from the cookies and fell back to amazon.com.
- **Breaking.** `clear-cart` is only there when `basket.allowClear` is `true`.
  Why: it empties the whole basket, including what the account holder put there.
- `get-orders-history` can be switched off with `orders.enabled`.
  Why: not everyone wants an assistant reading their orders.
- **Breaking.** The project uses pnpm only. Run `pnpm install` where the README said `npm install -D`.
  Why: two lockfiles were committed and they could disagree about what gets installed.
- The build no longer runs `chmod` and the clean script no longer runs `rm`.
  Why: neither exists on Windows, so the project could not be built there.

### Removed

- The scripts in `src/*.test.ts`.
  Why: they called live Amazon, checked nothing and did not run on Windows. The live smoke test replaces them.
- `claude_desktop_config.json` and `mcp-server-amazon.log`.
  Why: both were symlinks into one macOS user's home folder and were broken on every other machine.
- `.claude/settings.local.json`.
  Why: it is one person's local tool settings and does not belong in the repository.

### Fixed

The fixes below are in the new page extractors in `src/pages/` and the types in `src/domain/`. They are tested
against hand-made amazon.co.uk pages. The tools still call the original code and move over in a later change.

- The basket extractor recognises an empty basket by its structure and by both wordings, "Cart" and "Basket".
  Why: the original check looked for the US wording only, so an empty basket on amazon.co.uk was misread.
- The basket extractor returns every row. A price that cannot be read is marked `unknown`.
  Why: rows with no readable title or price were dropped without a word, so the basket looked smaller than it was.
- An ASIN is a checked type: exactly ten capital letters and digits. Anything else is refused with `invalid-asin`.
  Why: the only check was the length, and an unchecked ASIN went straight into a CSS selector.
- A price is an amount and a currency, such as 24.99 and `GBP`.
  Why: prices were passed on as whatever text the page held, so nothing could add them up or compare them.
- Every field has a list of selectors in order of preference, and the extractor reports each fallback it used.
  Why: there was one hard-coded selector per element, so the server broke whenever Amazon moved something.
- A page with no title, basket rows, results list or order list the extractor knows fails with `page-changed`.
  Why: a changed page came back as an empty result, which looks the same as an empty basket or no orders.
- The order extractor leaves the delivery name and address out unless `includeDeliveryAddress` is set.
  Why: the original handed them to the model with every order.
