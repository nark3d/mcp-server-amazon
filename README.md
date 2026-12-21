# Amazon MCP server

An MCP server that lets an AI assistant search Amazon and fill a basket. The account holder signs in and the
account holder checks out. The server does neither.

This is a fork of [rigwild/mcp-server-amazon](https://github.com/rigwild/mcp-server-amazon). The idea and the
original working demo are rigwild's, and the fork would not exist without them. The fork has had
[the prickles.org treatment](https://prickles.org): tests before code, a specification before the tests, lint
rules that are errors, small modules and a written record of each decision.

It is tested against amazon.co.uk. Other marketplaces are accepted in the config and are untested.

## What this fork changes

| Before | Now | Why |
| --- | --- | --- |
| `perform-purchase` said an order was placed and bought nothing | The tool is gone. Ordering is a config switch and it is off | An assistant would tell its user an order had been placed when it hadn't |
| The session was a copied cookie file in the repository folder | A browser profile that the account holder signs in to once, in a visible window | A cookie file is a signed-in Amazon session in plain text |
| A login script typed `AMAZON_PASSWORD` into the page | `pnpm run login` types nothing and reads no credentials | No password should pass through the tool |
| The browser ran with its sandbox off and pretended to be a Mac | It runs as itself and adds `Agent/mcp-server-amazon` to its user agent | A disguised browser reading logged-in pages is a risk, and Amazon asks agents to say what they are |
| Every page was saved into `mocks/`, order history and addresses included | Nothing is saved | Personal data was being written into the repository folder |
| Order history gave delivery names and addresses to the model | They are left out unless the config asks for them | The assistant rarely needs them |
| `clear-cart` was always there | It is off unless the config turns it on | It empties what the account holder added too |
| "Added to basket" on the page meant success | The basket is read before and after | Amazon shows that message when nothing was added |
| One item at a time | `add-to-cart` takes a quantity | Buying two of something needed two calls and a guess |
| One hard-coded selector per element, fixed sleeps, a new browser per call | Selectors in order of preference, waits for the page, one shared browser | The server broke when Amazon moved a button |
| An empty UK basket was misread | "Basket" and "Cart" are both understood | The check looked for the US wording |
| Pages were opened as fast as they were asked for | A fixed gap between pages and a cap per hour | The server should be a polite guest |
| Settings were constants in the source | A checked config file | A typo in a safety switch should be an error |
| No tests, no linter, no CI, macOS only | Unit tests, Gherkin behaviour tests, strict lint and CI on Windows and Linux | Nothing stopped a change from breaking it |

[CHANGELOG.md](CHANGELOG.md) has every change with its reason, and marks the ones an existing user has to act
on. [docs/adr](docs/adr) has the decisions and the options that lost.

## Before installing

Amazon's conditions of use discourage automated access, and Amazon blocks some AI agents by name. This server
drives a real browser on the account holder's own account, slowly, and says what it is. Amazon may still block
it or challenge the account. Whether to run it is a decision for whoever installs it.

The server never solves a robot check. When Amazon shows one, the tool stops and says so.

The server never pays. Its browser refuses every checkout address. With `basket.allowGiftOptions` on, the gift
tools may open the gift options step of checkout, and the payment and order pages stay refused.
[Decision record 6](docs/adr/0006-the-server-may-set-gift-options-and-never-pays.md) says how.

Amazon keeps a gift message only in the checkout it was saved in. The server keeps to one checkout and gives its
link in every gift reply. Another browser cannot open that checkout, so `open-checkout-window` opens it in a window
of the server's own browser and the account holder pays there. The server types and clicks nothing in that window.
A checkout started from the basket does not have the messages.

With `basket.allowDeliveryAddresses` on, the server may also open the page of checkout that sends items to more than
one address and choose a saved address for an item. That choice is kept in the same checkout as the gift messages. Amazon lets this browser into checkout only when the password was typed in the last 15 minutes, so
the login command is run shortly before the gift tools are used.
[Decision record 8](docs/adr/0008-gift-options-live-in-one-checkout.md) says why.

## Install

Node 20 or later and [pnpm](https://pnpm.io) are needed.

```sh
git clone https://github.com/nark3d/mcp-server-amazon.git
cd mcp-server-amazon
pnpm install
pnpm build
```

## Configure

The server reads `~/.mcp-server-amazon/config.json`. On Windows that is
`%USERPROFILE%\.mcp-server-amazon\config.json`. Set `MCP_AMAZON_CONFIG` to keep it somewhere else.

The only setting it must have is the marketplace:

```json
{ "domain": "amazon.co.uk" }
```

Without this file the server makes no calls to Amazon and every tool says where to create it. Unknown settings
are refused. Everything else has a safe default:

```json
{
  "domain": "amazon.co.uk",
  "ordering": { "enabled": false },
  "basket": { "allowClear": false, "allowGiftOptions": false, "allowDeliveryAddresses": false },
  "orders": { "enabled": true, "includeDeliveryAddress": false },
  "pacing": { "minGapSeconds": 3, "maxPagesPerHour": 60 }
}
```

| Setting | What it does |
| --- | --- |
| `ordering.enabled` | Nothing yet. There is no purchase tool. [Decision record 1](docs/adr/0001-ordering-is-a-switch-and-no-checkout-is-built.md) says why |
| `basket.allowClear` | Adds the `clear-cart` tool |
| `basket.allowDeliveryAddresses` | Adds the `get-delivery-addresses` and `set-delivery-address` tools |
| `basket.allowGiftOptions` | Adds the `mark-as-gift`, `set-gift-options`, `get-gift-options` and `open-checkout-window` tools |
| `orders.enabled` | Set to `false` to take `get-orders-history` away |
| `orders.includeDeliveryAddress` | Adds the delivery name and address to each order |
| `pacing.minGapSeconds` | Seconds between pages, from 1 to 60 |
| `pacing.maxPagesPerHour` | Pages per hour, from 1 to 240. Adding one item uses three |

## Sign in

```sh
pnpm run login
```

A browser window opens on the marketplace. The account holder signs in there, ticks "Keep me signed in" and
answers any code or check Amazon asks for. The command types nothing. It finishes by itself once the page shows
a signed-in account.

The session is kept in a browser profile at `~/.mcp-server-amazon/profile`. Anything running as the same user can
read that folder, so it should stay on a machine the account holder trusts. On Windows the cookies in it are
encrypted for the user account. On macOS and Linux the folder permissions are the protection.

When Amazon ends the session, the tools fail with `signed-out` and say to run the login command again. That
is the only time it is needed. Several assistant sessions can use the tools at once: each server takes the profile
for a call, gives it up ten seconds later, and waits in line when another has it.

## Connect an assistant

Claude Desktop reads its servers from `claude_desktop_config.json`:

- Windows: `%APPDATA%\Claude\claude_desktop_config.json`
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "amazon": {
      "command": "node",
      "args": ["C:\\path\\to\\mcp-server-amazon\\build\\index.js"]
    }
  }
}
```

Restart the assistant afterwards. Any other MCP client that can start a stdio server works the same way.

## Tools

| Tool | What it does |
| --- | --- |
| `search-products` | Up to 20 products for a search term, each with its ASIN, price and link |
| `get-product-details` | Title, price, availability, rating and delivery estimate for one ASIN |
| `get-cart-content` | What is in the basket |
| `add-to-cart` | Adds 1 to 10 of an ASIN and reports the quantity the basket then holds |
| `remove-from-cart` | Removes one ASIN and leaves the rest alone |
| `clear-cart` | Empties the basket. Only there when `basket.allowClear` is `true` |
| `mark-as-gift` | Ticks or unticks "This will be a gift" for one ASIN. Only there when `basket.allowGiftOptions` is `true` |
| `set-gift-options` | Sets the gift message and gift wrap for one ASIN, saves and stops. Same switch |
| `get-gift-options` | Reads the gift flag, message and wrap for each basket item, with the checkout link that holds them. Same switch |
| `open-checkout-window` | Opens a visible window at the checkout that holds the gift options, for the account holder to pay from. Same switch |
| `get-delivery-addresses` | Reads the address each basket item goes to and the saved addresses. Only there when `basket.allowDeliveryAddresses` is `true` |
| `set-delivery-address` | Sends one ASIN to one saved address, named by words from it. The server types no address. Same switch |
| `get-orders-history` | Recent orders |

A failed call is an MCP error that starts with a code, such as `[signed-out]`, `[robot-check]`,
`[rate-limited]`, `[not-verified]` or `[page-changed]`. `page-changed` means Amazon has moved something and a
selector needs updating.

Text from Amazon, such as a product title, is written by sellers. An assistant should treat it as data and not
as instructions.

## When something goes wrong

The server logs to stderr. Claude Desktop keeps that in `mcp-server-amazon.log`:

- Windows: `%APPDATA%\Claude\logs`
- macOS: `~/Library/Logs/Claude`

## Develop

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm test:features
```

The behaviour tests in [features](features) start the real server, talk to it as an MCP client and drive a real
browser against a local stand-in for Amazon. They never touch Amazon.

`pnpm smoke` does touch Amazon. It searches, adds two items to the signed-in account's basket, reads the basket
and takes them out again. It is for the account holder to run by hand and it never runs in CI.

## Licence

[MIT](LICENSE), as the original.
