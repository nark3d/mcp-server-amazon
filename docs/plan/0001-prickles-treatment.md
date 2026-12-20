# Plan: make the Amazon MCP server safe to use

Date: 2026-12-20. Status: approved by the maintainer on 2026-12-20, including decisions D1 to D9.

This is a fork of [rigwild/mcp-server-amazon](https://github.com/rigwild/mcp-server-amazon), taken at commit
`eb8ff66`. The original is a good idea and a working demo. It is not yet something to point at a real account:
it tells the assistant an order was placed when it wasn't, it keeps a signed-in session in a text file and it
breaks whenever Amazon moves a button.

The fork keeps the idea and fixes those things. An assistant can search Amazon and fill the basket. The account
holder signs in and the account holder checks out. The server does neither. It is tested against amazon.co.uk
first.

The work follows the [prickles.org](https://prickles.org) tenets. Tests come before code and the spec comes
before the tests. The linter's rules are errors, not warnings. Modules are small and do one job. The spec is the
set of Gherkin files in [`features/`](../../features).

## 1. What reading the code found

File references are to upstream `main` at `eb8ff66`.

### Safety

| Finding | Where |
| --- | --- |
| `perform-purchase` always answers "Purchase confirmed!" and buys nothing | `src/index.ts:288` |
| Every live call saves the page HTML into `mocks/`. That includes the order history, with delivery names and addresses | `src/config.ts:11`, `cart.ts:61`, `orders.ts:42`, `products.ts:65,232` |
| The session is a plain-text cookie file in the repository root | `src/config.ts:13`, `utils.ts:14` |
| The login script reads `AMAZON_PASSWORD` from the environment and types it into the page | `login_and_save_cookies.cjs:113` |
| The browser starts with `--no-sandbox` and `--disable-web-security` | `src/utils.ts:39` |
| The browser pretends to be something else: a Mac user agent, `navigator.webdriver` hidden, automation flags stripped | `src/utils.ts:39-65` |
| `clear-cart` empties the whole basket, including things the account holder put there | `src/cart.ts:232` |
| `get-orders-history` hands delivery names and addresses to the model | `src/orders.ts:77` |
| A committed fixture contains a real person's first name and street address, 48 times | `mocks/getOrdersHistory.html` |
| `remove-from-cart` puts an unchecked ASIN straight into a CSS selector | `src/cart.ts:334` |

### Reliability

| Finding | Where |
| --- | --- |
| A new browser starts and closes for every tool call | every function calls `createBrowserAndPage` |
| Fixed sleeps where the code should wait for something to happen | `src/cart.ts:178,284,359` |
| One hard-coded selector per element. Success is judged by reading the confirmation text | `src/cart.ts:188,206,211` |
| A click is not awaited | `src/cart.ts:176` |
| The empty-basket check looks for the US wording, "Cart". The UK site says "Basket", so an empty basket is misread | `src/cart.ts:86` |
| Basket rows with no readable title or price are dropped without a word | `src/cart.ts:114` |
| `add-to-cart` has no quantity | `src/index.ts:93` |
| Nothing is retried and a robot-check page is not recognised | |
| The marketplace is guessed from whichever cookie comes first. The default is amazon.com | `src/config.ts:38` |
| An ASIN is checked for length and nothing else | `src/index.ts:99`, `src/cart.ts:150` |
| A failed tool call comes back as ordinary text, so the client can't tell it failed | `src/index.ts` |
| `__dirname` comes from `URL.pathname`, which is wrong on Windows | four files |
| The build runs `chmod` and the clean script runs `rm`. Neither works on Windows | `package.json` |

### Quality and docs

| Finding | Where |
| --- | --- |
| The tests are scripts that call live Amazon and print ticks. On Windows they don't run at all | `src/*.test.ts` |
| Every fixture is an amazon.com page | `mocks/` |
| No linter, no formatter, no CI | |
| Two lockfiles are committed | `package-lock.json`, `pnpm-lock.yaml` |
| `CLAUDE.md` and `LLM/CLAUDE.md` describe a file, an environment variable and retry logic that don't exist | |
| Setup and log paths are written for macOS only | `README.md` |
| Two committed files are macOS symlinks, broken on every other machine | `claude_desktop_config.json`, `mcp-server-amazon.log` |
| Someone's personal settings file is committed | `.claude/settings.local.json` |
| The image download is dead code outside mock mode | `src/utils.ts:71`, `src/products.ts:137` |

## 2. Decisions

Each of these becomes a decision record in `docs/adr/`, written in the same pull request as the change. A record
stays Proposed until the maintainer accepts it.

### D1. Ordering is a switch and the switch is off

The fake `perform-purchase` tool is deleted. A config setting, `ordering.enabled`, takes its place and defaults
to `false`. With it off, no purchase tool is registered, so the assistant has nothing to call.

A real checkout is not part of this work. The only way to prove a checkout works is to place an order, and
unproven code that spends money is worse than no code. If the switch is turned on before a checkout exists, the
server still registers no purchase tool and says so in its log. The decision record sets the bar for whoever
builds it later: the tool must ask for an explicit confirmation that names the total, and it may only report
success after reading Amazon's own order confirmation.

The alternative is to build the checkout now. It lost because it can't be tested.

### D2. The session lives in a browser profile

The cookie file goes. So do the password variables. The server uses a browser profile of its own, and the
account holder signs in to it once in a visible window. Amazon's CAPTCHA, one-time code and "keep me signed in"
are all handled by the person, in the browser, where they belong.

The profile sits in `~/.mcp-server-amazon/profile`. On Windows that is `%USERPROFILE%\.mcp-server-amazon\profile`.
`%LOCALAPPDATA%` looks like the obvious place and is the wrong one: a packaged Windows app gets a private copy of
it. A server started by that app and a `login` command run from a terminal would then be using two different
profiles, and the server would never be signed in.

### D3. Settings come from a config file

`~/.mcp-server-amazon/config.json`, or wherever `MCP_AMAZON_CONFIG` points. It is checked with zod and unknown
keys are refused, so a typo in a safety switch is an error instead of a silent default.

```json
{
  "domain": "amazon.co.uk",
  "ordering": { "enabled": false },
  "basket": { "allowClear": false },
  "orders": { "enabled": true, "includeDeliveryAddress": false },
  "diagnostics": { "savePages": false }
}
```

With no config file the server makes no calls to Amazon. Every tool replies with the path of the file to create.
`clear-cart` and delivery addresses stay off until the config turns them on.

### D4. The browser runs as itself

`--no-sandbox`, `--disable-web-security`, the fake user agent and the `navigator.webdriver` override all go. If
Amazon shows a robot check, the tool stops and says so. It never tries to solve one.

Amazon's conditions of use discourage automated access. The README will say that plainly and leave the choice
to whoever installs the server.

### D5. Quantity means "add this many more"

`add-to-cart` takes a `quantity` from 1 to 10, default 1. The reply gives the quantity the basket holds
afterwards, read back from the basket page.

### D6. Tool names stay as they are

`add-to-cart`, `get-cart-content` and the rest keep their names. Anyone moving over from the original server
keeps their prompts.

### D7. One toolchain, and its rules are errors

pnpm only. Vitest for unit tests and cucumber-js for the feature files. ESLint with the prickles limits set as
errors: functions of 15 lines, files of 150, three parameters, complexity of 3, no `any`, explicit return types,
kebab-case file names and no import cycles. `tsc --noEmit`. GitHub Actions on Windows and Linux.

The existing `src/` starts under a legacy override scoped to that folder. The override shrinks with each slice
and is gone by the last one.

### D8. Fixtures are UK pages with fake people in them

The committed amazon.com pages are deleted. The new fixtures are small amazon.co.uk pages, cut down by hand,
with names, addresses and order numbers swapped for obvious fakes. When `diagnostics.savePages` is on, pages are
saved next to the config file and never inside the repository.

### D9. The docs are written for a stranger

See the next section.

## 3. Docs: what the fork changed and why

The repository is public and other people will install it. Someone arriving from the original project needs
three answers quickly. What is different? Why? Does it break anything for them?

Nothing in the repository names a person or talks to one. Documents use the third person: "the account holder",
"the user", "the maintainer".

There are three places to look, each one deeper than the last.

**The README** opens by crediting the original author with a link to their repository, and says the fork has
had "the prickles.org treatment" with a link. Then comes a table headed "What this fork changes", holding only
the changes a user would notice:

| Before | Now | Why |
| --- | --- | --- |
| `perform-purchase` said an order was placed and bought nothing | The tool is gone. Ordering is a config switch and it is off | An assistant would tell its user an order had been placed when it hadn't |

Setup for Windows, macOS and Linux follows the table.

**`CHANGELOG.md`** follows [Keep a Changelog](https://keepachangelog.com). Its first line names the commit the
fork started from. Entries sit under Removed, Changed, Added, Fixed and Security. Each entry says what changed
in one line and why in the next, and links to the decision record and the pull request. Anything an existing user
has to act on is marked Breaking and says what to do:

> **Breaking.** `amazonCookies.json` is no longer read. Run `login` once and sign in in the window that opens.
> Why: a copied cookie file is a signed-in Amazon session sitting in plain text.

**`docs/adr/`** holds one page per decision, with the options that were weighed and why each one lost. The
changelog links to these and doesn't repeat them.

Three rules stop these drifting apart:

- The changelog entry is written in the same pull request as the change. CI fails a pull request that changes
  `src/` and leaves `CHANGELOG.md` alone.
- The README table is built from the changelog in the last slice.
- `CLAUDE.md` is rewritten to describe the code as it is, and `LLM/` is deleted.

The original MIT licence and its copyright line are not touched.

## 4. How the code is laid out afterwards

```text
src/
  config/        load-config, config-schema (zod), config-paths
  domain/        asin (branded type and guard), money, basket, product, order
  browser/       session (one browser, started on demand, closed when idle), call-queue, navigate
  pages/         <page>-selectors (in order of preference), <page>-extract (HTML in, domain type out),
                 page-kind (signed out, robot check, not found)
  basket/        add-item, remove-item, clear-basket, read-basket
  catalogue/     search-products, product-details
  orders/        order-history
  tools/         one thin file per MCP tool, register-tools (reads the switches)
  cli/           login, server entry
features/        the Gherkin
test/            step definitions, a fake Amazon site, fixtures
docs/adr/        decision records
```

The behaviour tests run a real MCP client against the real server driving a real browser. The only stand-in is
Amazon itself, replaced by a local web server that serves the fixtures.

## 5. Slices

Each slice is one short branch and one pull request into `main`.

| # | Slice | What is in it | Done when |
| --- | --- | --- | --- |
| 0 | Plan and specs | This file and `features/` | The maintainer approves it |
| 1 | Gates | pnpm only, ESLint, Vitest, cucumber, `tsc`, CI, a build that works on Windows, `CHANGELOG.md` started, broken symlinks and the personal settings file removed | CI is green and required |
| 2 | Config and tool registry | Config file, switches, fake purchase deleted, proper MCP errors, page saving deleted | `tool-registration.feature` passes |
| 3 | Session | Profile, `login` command, one browser with a queue, signed-out and robot-check detection, cookie code and password script deleted | `session.feature` passes |
| 4 | Pages | ASIN type, selectors with fallbacks, extractors, UK fixtures | `search-and-details.feature` passes |
| 5 | Basket | Quantity, checking by re-reading the basket, remove, optional clear, retry | `basket.feature` and `resilience.feature` pass |
| 6 | Orders, docs and the live run | Address trimming, README, `CLAUDE.md`, `LLM/` deleted, live smoke test | `orders.feature` passes and so does the live smoke test |

Every pull request has Plan, Approval and Self-Review sections and its changelog entries. Slices 3, 4 and 5 are
each close to the 400-line limit for a reviewable pull request. If one goes over, it gets split.

## 6. How it is checked

Every slice runs `pnpm lint && pnpm typecheck && pnpm test && pnpm test:features`, on the developer's machine and
in CI.

The live smoke test is `pnpm smoke`. It is opt-in, it never runs in CI and it needs a signed-in profile. It
searches amazon.co.uk, adds two items with quantities of 1 and 2, reads the basket and removes one. It checks
that no purchase tool is listed. Then it removes the other item, so the basket ends as it started. It only
removes the ASINs it added.

## 7. Where a person is needed

1. The maintainer approves this plan and the feature files, and rules on D1 to D9.
2. In slice 3 the account holder runs `login` once and signs in in the window that opens.
3. In slice 6 the account holder is present for the live smoke test, because it touches a real basket.
4. Nobody. The agent merges each pull request once CI is green and its self-review is written. A second review before every merge slowed the work down and caught nothing the gates had not. The maintainer reads the changelog instead.

## 8. Checked while building, not assumed

- Whether amazon.co.uk accepts the `/-/en/` path prefix. The plan is to drop it and use `/dp/<ASIN>` and
  `/gp/cart/view.html`.
- The MCP SDK's current way of registering tools, read from the installed package.
- That a profile signed in through a visible window is still signed in when the browser runs headless.
- How the browser protects the profile's cookies on disk on each platform.
- The real amazon.co.uk selectors for the basket, product, search and order pages.
