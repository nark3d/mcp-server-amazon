<p align="center">
  <img src="docs/assets/hero.svg" alt="mcp-server-amazon. An assistant fills the basket. A person pays." width="100%">
</p>

<p align="center">
  <a href="https://github.com/nark3d/mcp-server-amazon/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/nark3d/mcp-server-amazon/ci.yml?branch=main&style=flat-square&label=CI"></a>
  <img alt="Lint: every rule an error" src="https://img.shields.io/badge/lint-every%20rule%20an%20error-2ea44f?style=flat-square">
  <img alt="TypeScript strict, no any" src="https://img.shields.io/badge/TypeScript-strict%2C%20no%20any-3178c6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Tested on Windows and Linux" src="https://img.shields.io/badge/tested%20on-Windows%20%7C%20Linux-555?style=flat-square">
  <img alt="Node 20 or later" src="https://img.shields.io/badge/node-%E2%89%A5%2020-339933?style=flat-square&logo=nodedotjs&logoColor=white">
  <a href="https://modelcontextprotocol.io"><img alt="Model Context Protocol" src="https://img.shields.io/badge/MCP-stdio%20server-7c3aed?style=flat-square"></a>
  <img alt="Pays: never" src="https://img.shields.io/badge/pays-never-ff9900?style=flat-square">
  <a href="https://prickles.org"><img alt="The prickles.org treatment" src="https://img.shields.io/badge/treatment-prickles.org-111?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-blue?style=flat-square"></a>
</p>

An MCP server that lets an AI assistant shop on Amazon. It searches, fills the basket, writes the gift messages
and sorts out who gets which parcel. Then it stops, and a person pays.

It drives a real browser on the account holder's own account. The account holder signs in by hand, once. The
server never sees a password and it cannot place an order.

This is a fork of [rigwild/mcp-server-amazon](https://github.com/rigwild/mcp-server-amazon). The idea and the
original working demo are rigwild's, and the fork would not exist without them. The fork has had
[the prickles.org treatment](https://prickles.org): tests before code, a specification before the tests, lint
rules that are errors, small modules and a written record of each decision.

It is tested against amazon.co.uk. Other marketplaces are accepted in the config and are untested.

<p align="center">
  <img src="docs/assets/demo.svg" alt="An illustration of a session: the assistant searches, adds two items, checks the basket, saves a gift message and opens the checkout in a window for the account holder to pay." width="820">
</p>

## Contents

- [What it can do](#what-it-can-do)
- [What it will never do](#what-it-will-never-do)
- [How it works](#how-it-works)
- [Before installing](#before-installing)
- [Quick start](#quick-start)
- [Tools](#tools)
- [Settings](#settings)
- [Sending presents](#sending-presents)
- [When something goes wrong](#when-something-goes-wrong)
- [What this fork changes](#what-this-fork-changes)
- [How it is built](#how-it-is-built)
- [Develop](#develop)
- [Credit and licence](#credit-and-licence)

## What it can do

| | The assistant can | The detail |
| --- | --- | --- |
| **Search** | Find products for a search term | Up to 20 results, each with its ASIN, price, rating, review count, delivery estimate and link |
| **Look closer** | Read one product page | Title, brand, price, availability, rating, the selected variant such as scent or size, and when it would arrive |
| **Fill the basket** | Add 1 to 10 of an item, remove one item, read the basket | Every change is checked by reading the basket before and after |
| **See the basket as a person does** | Read what the basket page shows beside each item | Delivery line with its latest arrival date, variant lines and whether "This will be a gift" is ticked |
| **Wrap presents** | Mark an item as a gift, set its gift message and gift wrap, read them back | Needs `basket.allowGiftOptions`. The message is saved exactly as given and then read back from Amazon |
| **Send presents to different people** | Read the saved addresses and choose one for each item | Needs `basket.allowDeliveryAddresses`. It chooses among saved addresses and types none |
| **Hand over** | Open the finished checkout in a visible window | The account holder reads it and pays there. The server touches nothing in that window |
| **Look back** | Read recent orders | Delivery names and addresses are left out unless the config asks for them |

## What it will never do

- **Pay.** There is no purchase tool. The server's browser refuses the payment and order pages before a request
  leaves the machine. This holds when a selector is wrong, when a script fires and when a page redirects by itself.
- **Type a password.** `pnpm run login` opens a window and types nothing. No credential passes through the tool.
- **Answer a robot check.** When Amazon shows one, the call stops with `robot-check` and the person deals with it.
- **Pretend to be a person.** No stealth plugin, no fake user agent and no sandbox switched off. The browser adds
  `Agent/mcp-server-amazon` to its real user agent and waits a fixed gap between pages.
- **Say "done" on a guess.** A basket change, a gift message and a delivery address are each read back from Amazon
  before the tool reports success. If the page does not agree, the answer is `not-verified`.

## How it works

The assistant talks MCP over stdio. The server owns one browser on a profile kept outside the repository. Every
call goes through the same queue, the same pacing and the same checkout gate.

```mermaid
flowchart LR
  A[AI assistant] -- "MCP over stdio" --> G

  subgraph S[mcp-server-amazon]
    direction LR
    G["Guard<br/>config and switches"] --> Q["Call queue<br/>one call at a time"]
    Q --> P["Pacer<br/>gap, hourly cap, Retry-After"]
    P --> B["Browser<br/>real Chrome, own profile"]
    B --> X["Extractors<br/>HTML in, checked types out"]
  end

  B -- "pages" --> AMZ[("Amazon")]
  B -. "payment and order pages" .-> STOP(["Refused by the checkout gate"])
  X -- "typed result or a coded error" --> A
```

### A change is checked, not assumed

Amazon shows "Added to basket" when nothing was added. So the page's own message is ignored and the basket is
the evidence.

```mermaid
sequenceDiagram
  participant A as Assistant
  participant S as Server
  participant Z as Amazon
  A->>S: add-to-cart B0EXAMPLE1, quantity 2
  S->>Z: read the basket
  Z-->>S: 0 of this item
  S->>Z: open the product, choose 2, add
  S->>Z: read the basket again
  Z-->>S: 2 of this item
  S-->>A: added, the basket now holds 2
  Note over S,A: If the second read does not show 2,<br/>the answer is not-verified
```

### The hard stop before payment

Checkout addresses are caught inside the browser, before the request is sent. What may pass is a short list.
Everything else in checkout is refused, including pages nobody has seen yet.

```mermaid
flowchart TD
  R["The browser asks for a checkout address"] --> T{"Which tool is running?"}
  T -- "any ordinary tool" --> NO(["Refused: checkout-stop"])
  T -- "a gift tool" --> GL{"Way in from the basket,<br/>gift options page<br/>or its save?"}
  T -- "a delivery address tool" --> DL{"Way in from the basket,<br/>gift options page,<br/>addresses page or its save?"}
  GL -- "yes" --> OK(["Let through"])
  DL -- "yes" --> OK
  GL -- "no" --> NO
  DL -- "no" --> NO
```

The one window the account holder pays in has no gate, and the server does nothing in it.
[Decision record 6](docs/adr/0006-the-server-may-set-gift-options-and-never-pays.md) and
[record 9](docs/adr/0009-the-account-holder-pays-in-a-window-of-the-servers-browser.md) say why.

## Before installing

Amazon's conditions of use discourage automated access, and Amazon blocks some AI agents by name. This server
drives a real browser on the account holder's own account, slowly, and says what it is. Amazon may still block
it or challenge the account. Whether to run it is a decision for whoever installs it.

The session is a signed-in browser profile on disk. Anything running as the same user can read it, so it belongs
on a machine the account holder trusts.

## Quick start

Node 20 or later and [pnpm](https://pnpm.io) are needed.

**1. Install**

```sh
git clone https://github.com/nark3d/mcp-server-amazon.git
cd mcp-server-amazon
pnpm install
pnpm build
```

**2. Say which marketplace**

Create `~/.mcp-server-amazon/config.json`. On Windows that is `%USERPROFILE%\.mcp-server-amazon\config.json`.

```json
{ "domain": "amazon.co.uk" }
```

Without this file the server makes no calls to Amazon and every tool says where to create it.

**3. Sign in**

```sh
pnpm run login
```

A browser window opens on the marketplace. The account holder signs in there, ticks "Keep me signed in" and
answers any code or check Amazon asks for. The command types nothing. It finishes by itself once the page shows
a signed-in account.

**4. Connect an assistant**

Claude Code:

```sh
claude mcp add --scope user amazon -- node /path/to/mcp-server-amazon/build/index.js
```

Claude Desktop, in `claude_desktop_config.json`. Settings, Developer, Edit Config opens the right file:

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

**5. Ask for something**

> Find a scented candle gift set under £25 and put two in the basket.

## Tools

Five tools are always there. The rest appear only when a setting turns them on.

| Tool | What it does | Kind | Needs |
| --- | --- | --- | --- |
| `search-products` | Up to 20 products for a search term | Reads | |
| `get-product-details` | One product page, by ASIN | Reads | |
| `get-cart-content` | What is in the basket | Reads | |
| `add-to-cart` | Adds 1 to 10 of an ASIN and reports the quantity the basket then holds | Changes the basket | |
| `remove-from-cart` | Removes one ASIN and leaves the rest alone | Removes | |
| `get-orders-history` | Recent orders | Reads | `orders.enabled`, on by default |
| `clear-cart` | Empties the basket | Removes | `basket.allowClear` |
| `mark-as-gift` | Ticks or unticks "This will be a gift" for one ASIN | Changes the basket | `basket.allowGiftOptions` |
| `set-gift-options` | Sets the gift message and gift wrap for one ASIN, saves and stops | Changes the basket | `basket.allowGiftOptions` |
| `get-gift-options` | The gift flag, message and wrap for each item, with the checkout link that holds them | Reads | `basket.allowGiftOptions` |
| `open-checkout-window` | Opens a visible window at the checkout that holds the gift options | Shows a window | `basket.allowGiftOptions` |
| `get-delivery-addresses` | The address each item goes to and the saved addresses | Reads | `basket.allowDeliveryAddresses` |
| `set-delivery-address` | Sends one ASIN to one saved address, named by words from it | Changes the basket | `basket.allowDeliveryAddresses` |

Each tool declares its kind to the client as MCP annotations, so a client can ask before a change and stay quiet
for a read.

Text from Amazon, such as a product title, is written by sellers. The server strips invisible characters from it
and cuts it at 500 characters. An assistant should still treat it as data and not as instructions.

## Settings

Unknown settings are refused, so a typo in a safety switch is an error and not a silent default. Everything
except `domain` has a safe default:

```json
{
  "domain": "amazon.co.uk",
  "ordering": { "enabled": false },
  "basket": { "allowClear": false, "allowGiftOptions": false, "allowDeliveryAddresses": false },
  "orders": { "enabled": true, "includeDeliveryAddress": false },
  "pacing": { "minGapSeconds": 3, "maxPagesPerHour": 60 },
  "diagnostics": { "savePages": false }
}
```

| Setting | What it does |
| --- | --- |
| `domain` | The marketplace, such as `amazon.co.uk`. The only setting that must be there |
| `ordering.enabled` | Nothing yet. There is no purchase tool. [Decision record 1](docs/adr/0001-ordering-is-a-switch-and-no-checkout-is-built.md) says why |
| `basket.allowClear` | Adds the `clear-cart` tool. It empties what the account holder added too |
| `basket.allowGiftOptions` | Adds `mark-as-gift`, `set-gift-options`, `get-gift-options` and `open-checkout-window` |
| `basket.allowDeliveryAddresses` | Adds `get-delivery-addresses` and `set-delivery-address`. Their replies carry names and addresses from the address book to the assistant |
| `orders.enabled` | Set to `false` to take `get-orders-history` away |
| `orders.includeDeliveryAddress` | Adds the delivery name and address to each order |
| `pacing.minGapSeconds` | Seconds between pages, from 1 to 60 |
| `pacing.maxPagesPerHour` | Pages per hour, from 1 to 240. Adding one item uses three |
| `diagnostics.savePages` | Saves each page the server reads into a `diagnostics` folder beside the config file, readable by the owner only. It is for fixing a selector. The pages hold personal data, so it is off unless asked for |

Set `MCP_AMAZON_CONFIG` to keep the config file somewhere else.

### The session

The session is kept in a browser profile at `~/.mcp-server-amazon/profile`. On Windows the cookies in it are
encrypted for the user account. On macOS and Linux the folder permissions are the protection.

Nothing holds the session. Each server takes the profile for a call, gives it up ten seconds later and waits in
line when another has it, so several assistant sessions can use the tools at once.

Amazon asks for the sign-in again before some pages, the order history and checkout among them, while the session
is still good. The server then opens a window of its own on the profile for a few seconds, types nothing, and
carries on if the window shows the account. Only when that window is asked to sign in too do the tools fail with
`signed-out` and say to run the login command again. That is the only time it is needed for ordinary shopping.

## Sending presents

Amazon only offers a gift message, gift wrap and a different address for each item inside checkout. With the
two switches on, the server goes that far and no further.

```mermaid
sequenceDiagram
  actor H as Account holder
  participant A as Assistant
  participant S as Server
  participant Z as Amazon
  H->>S: pnpm run login, password typed by hand
  A->>S: add-to-cart for each present
  A->>S: set-gift-options, one item at a time
  S->>Z: gift options page of one checkout
  Z-->>S: message saved and read back
  A->>S: set-delivery-address, one item at a time
  S->>Z: addresses page of the same checkout
  Z-->>S: address chosen and read back
  A->>S: open-checkout-window
  S-->>H: a visible window on that checkout
  H->>Z: reads it, pays
```

Four things are worth knowing first. Each was learned from amazon.co.uk and has a decision record.

- **Finish the basket first.** Amazon keeps a gift message only in the checkout it was saved in. A basket change
  afterwards starts a new checkout without the messages.
  [Record 8](docs/adr/0008-gift-options-live-in-one-checkout.md).
- **Pay from the server's window.** Another browser cannot open that checkout, even signed in to the same
  account. `open-checkout-window` opens it in a window of the server's own browser, and the other tools wait with
  `checkout-window-open` until it is closed.
  [Record 9](docs/adr/0009-the-account-holder-pays-in-a-window-of-the-servers-browser.md).
- **Sign in shortly before.** Amazon lets this browser into checkout only when the password was typed in the
  last 15 minutes. The login command is run just before the gift tools are used.
- **Addresses come from the address book.** The server chooses among saved addresses by words from them, such as
  a name or a postcode. Adding an address stays with the account holder.
  [Record 10](docs/adr/0010-the-server-may-choose-a-saved-delivery-address.md).

A gift message is 1 to 240 characters and holds no web address, which is what Amazon's own page enforces.

## When something goes wrong

A failed call is an MCP error that starts with a code in square brackets.

| Code | What it means | What to do |
| --- | --- | --- |
| `not-configured` | There is no config file, or it has a mistake | Create or correct it. The message says where and what |
| `signed-out` | Amazon asked for a sign-in, and asked again in a window the server opened by itself | Run `pnpm run login`, unless the message says the session is good. Then try again in a few minutes |
| `robot-check` | Amazon showed a robot check | Open Amazon in the login window and complete it by hand |
| `profile-in-use` | Something has held the browser profile for too long | Close the checkout window or the other program and try again |
| `rate-limited` | The hourly cap is reached, or Amazon asked for a pause | Wait. The message says for how long |
| `amazon-unavailable` | Amazon kept failing after two more tries | Try later |
| `not-found`, `unavailable` | No such product, or it cannot be bought now | Choose another |
| `not-in-basket` | The item to change is not in the basket | Read the basket |
| `not-verified` | Amazon did not show the change after it was made | Read the result back and try once more. The message says what the page held |
| `page-changed` | Amazon has moved something and a selector needs updating | Open an issue. `diagnostics.savePages` captures the page |
| `checkout-stop` | The browser was sent somewhere in checkout it may not go | Nothing was done there. The message names the address |
| `checkout-window-open` | The checkout window is open | Finish or close it |
| `no-checkout` | No checkout holds gift options yet | Set the gift options first |
| `no-gift-option`, `gift-item-not-found` | The item has no gift choice, or cannot be matched at checkout | Mark it by hand |
| `gift-message-refused`, `invalid-gift-message` | Amazon's page or the server's own check objected to the message | Change the message |
| `address-not-found`, `delivery-item-not-found` | No single saved address has those words, or the item cannot be matched | The message lists the address book |
| `invalid-asin`, `invalid-quantity` | An ASIN is ten letters and digits. A quantity is 1 to 10 | Correct the input |
| `failed` | Something unexpected. The detail is kept out of the reply and goes to the log | Read the log |

The server logs to stderr. Claude Desktop keeps that in `mcp-server-amazon.log`, in `%APPDATA%\Claude\logs` on
Windows and `~/Library/Logs/Claude` on macOS.

## What this fork changes

| Before | Now | Why |
| --- | --- | --- |
| `perform-purchase` said an order was placed and bought nothing | The tool is gone. The browser refuses the payment and order pages | An assistant would tell its user an order had been placed when it hadn't |
| The session was a copied cookie file in the repository folder | A browser profile that the account holder signs in to once, in a visible window | A cookie file is a signed-in Amazon session in plain text |
| A login script typed `AMAZON_PASSWORD` into the page | `pnpm run login` types nothing and reads no credentials | No password should pass through the tool |
| The browser ran with its sandbox off and pretended to be a Mac | It runs as itself and adds `Agent/mcp-server-amazon` to its user agent | A disguised browser reading logged-in pages is a risk, and Amazon asks agents to say what they are |
| Every page was saved into `mocks/`, order history and addresses included | Nothing is saved unless a setting asks, and then outside the repository | Personal data was being written into the repository folder |
| Order history gave delivery names and addresses to the model | They are left out unless the config asks for them | The assistant rarely needs them |
| `clear-cart` was always there | It is off unless the config turns it on | It empties what the account holder added too |
| "Added to basket" on the page meant success | The basket is read before and after | Amazon shows that message when nothing was added |
| One item at a time | `add-to-cart` takes a quantity | Buying two of something needed two calls and a guess |
| One hard-coded selector per element, fixed sleeps, a new browser per call | Selectors in order of preference, waits for the page, one shared browser | The server broke when Amazon moved a button |
| An empty UK basket was misread | "Basket" and "Cart" are both understood | The check looked for the US wording |
| Pages were opened as fast as they were asked for | A fixed gap between pages and a cap per hour | The server should be a polite guest |
| Settings were constants in the source | A checked config file | A typo in a safety switch should be an error |
| A product was a title and a price | Brand, variant, rating, reviews and delivery dates | Choosing a present needs to know which scent and whether it arrives in time |
| No gift messages, gift wrap or second address | Tools for each, behind switches, stopping before payment | A basket of presents could not be finished without them |
| No tests, no linter, no CI, macOS only | Unit tests, Gherkin behaviour tests, strict lint and CI on Windows and Linux | Nothing stopped a change from breaking it |

[CHANGELOG.md](CHANGELOG.md) has every change with its reason, and marks the ones an existing user has to act
on.

## How it is built

The rules come from [prickles.org](https://prickles.org) and the linter enforces them. A warning does not exist:
every rule is an error and CI fails on it.

| Rule | Limit |
| --- | --- |
| Lines in a function | 15 |
| Lines in a file | 150 |
| Parameters | 3 |
| Complexity | 3 |
| `any` | None |
| Comments | None. A name carries the meaning |
| Disabled lint rules | None |
| Import cycles | None |

- **Specification first.** The Gherkin in [features](features) says what the server does. 101 scenarios start the
  real server, talk to it as an MCP client and drive a real browser against a local stand-in for Amazon.
- **Tests first.** 433 unit tests sit beside the code they test. Each page has a pure extractor: HTML in, a
  checked type out.
- **Decisions on record.** [docs/adr](docs/adr) has ten, each with the options that lost.
- **A changelog that is checked.** CI fails a pull request that changes `src/` without saying what and why.
- **Nothing touches Amazon in a test.** `pnpm smoke` does, and only the account holder runs it.

| Record | Decision |
| --- | --- |
| [1](docs/adr/0001-ordering-is-a-switch-and-no-checkout-is-built.md) | Ordering is a switch and no checkout is built |
| [2](docs/adr/0002-settings-come-from-a-config-file.md) | Settings come from a config file |
| [3](docs/adr/0003-the-session-lives-in-a-browser-profile.md) | The session lives in a browser profile |
| [4](docs/adr/0004-the-browser-runs-as-itself.md) | The browser runs as itself |
| [5](docs/adr/0005-pages-are-paced-and-basket-changes-are-checked.md) | Pages are paced and basket changes are checked |
| [6](docs/adr/0006-the-server-may-set-gift-options-and-never-pays.md) | The server may set gift options and never pays |
| [7](docs/adr/0007-nothing-holds-the-session.md) | Nothing holds the session |
| [8](docs/adr/0008-gift-options-live-in-one-checkout.md) | Gift options live in one checkout |
| [9](docs/adr/0009-the-account-holder-pays-in-a-window-of-the-servers-browser.md) | The account holder pays in a window of the server's browser |
| [10](docs/adr/0010-the-server-may-choose-a-saved-delivery-address.md) | The server may choose a saved delivery address |
| [11](docs/adr/0011-the-server-looks-in-a-window-before-it-says-signed-out.md) | The server looks in a window of its own before it says signed-out |

## Develop

```sh
pnpm lint            # ESLint, every rule an error
pnpm typecheck       # tsc --noEmit
pnpm test            # unit tests
pnpm test:features   # behaviour tests against the stand-in, about ten minutes
pnpm build
```

`FEATURE=features/basket.feature pnpm test:features` runs one feature.

`pnpm smoke` touches Amazon. It searches, adds two items to the signed-in account's basket, reads the basket and
takes them out again. It is for the account holder to run by hand and it never runs in CI.

Pull requests are welcome at [nark3d/mcp-server-amazon](https://github.com/nark3d/mcp-server-amazon). A change to
behaviour starts with a failing scenario or spec. [CLAUDE.md](CLAUDE.md) has the rules an AI agent works to here.

## Credit and licence

The idea and the first working version are [rigwild](https://github.com/rigwild)'s, in
[rigwild/mcp-server-amazon](https://github.com/rigwild/mcp-server-amazon).

The way the fork was rebuilt is [prickles.org](https://prickles.org)'s: a specification first, tests before
code and a linter whose every rule is an error.

[MIT](LICENSE), as the original. This project is not affiliated with Amazon.
