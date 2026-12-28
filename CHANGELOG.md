# Changelog

This is a fork of [rigwild/mcp-server-amazon](https://github.com/rigwild/mcp-server-amazon), taken at commit
[`eb8ff66`](https://github.com/rigwild/mcp-server-amazon/commit/eb8ff66). Everything below is what the fork has
changed since then and why. The reasoning behind the bigger decisions is in [`docs/adr/`](docs/adr) and the plan
is in [`docs/plan/`](docs/plan/0001-prickles-treatment.md).

The format follows [Keep a Changelog](https://keepachangelog.com). An entry marked **Breaking** needs an existing
user to do something.

## Unreleased

### Security

- Text read from Amazon has invisible characters removed and is cut at 500 characters.
  Why: a product title is written by a seller and goes straight to the model, so it is a way to slip instructions in.
- An unexpected failure is reported with a fixed message and its detail goes to the log.
  Why: the raw error could carry text from the page back to the model.
- The server's browser refuses every checkout address. A request to one is failed before it leaves, whether it comes from a click, a script or a redirect.
  Why: "never click Place your order" has to hold when a selector is wrong or a page redirects by itself.
  See [decision record 6](docs/adr/0006-the-server-may-set-gift-options-and-never-pays.md).
- `perform-purchase` is deleted. It bought nothing and always answered "Purchase confirmed!".
  Why: an assistant would tell its user an order had been placed when it hadn't.
  See [decision record 1](docs/adr/0001-ordering-is-a-switch-and-no-checkout-is-built.md).
- The server no longer saves every page it reads into `mocks/`.
  Why: that included the order history, with delivery names and addresses, written into the repository folder.
- **Breaking.** `amazonCookies.json` is no longer read. Run `pnpm run login` once and sign in in the window that opens.
  Why: a copied cookie file is a signed-in Amazon session sitting in plain text in the repository folder.
  See [decision record 3](docs/adr/0003-the-session-lives-in-a-browser-profile.md).
- The browser no longer starts with `--no-sandbox` or `--disable-web-security`.
  Why: both switch off protections that matter most in a browser holding a signed-in session.
  See [decision record 4](docs/adr/0004-the-browser-runs-as-itself.md).
- The browser no longer pretends to be something else. The fake Mac user agent, the hidden `navigator.webdriver` and the stripped automation flag are gone.
  Why: disguising automated access is dishonest towards Amazon and puts the account at risk.
- A robot check stops the call with a `robot-check` error. The server never answers one.
  Why: answering a robot check is exactly what the check exists to prevent.
- The `robot-check` error tells the user to open Amazon in the login window and complete the check there.
  Why: "try again later" left the user with nothing to do, and the check belongs to the person.
- The browser is driven over a pipe and opens no debugging port.
  Why: any local program can connect to a debugging port and take over the signed-in browser.
- A failed tool call is now an MCP error.
  Why: failures came back as ordinary text, so a client could not tell one from a success.

### Added

- `get-delivery-addresses` reads the address each basket item will be delivered to and the addresses saved in the address book. `set-delivery-address` sends one item to one of those saved addresses, named by words from it, and checks the choice by reading the page again. Both are there when the new switch `basket.allowDeliveryAddresses` is on.
  Why: presents in one order go to different people. Without this the account holder had to match every item to an address by hand at checkout.
  See [decision record 10](docs/adr/0010-the-server-may-choose-a-saved-delivery-address.md).
- `open-checkout-window` opens a window of the server's own browser at the checkout that holds the gift options. The account holder pays there. The server types and clicks nothing in it, and the other tools fail with `checkout-window-open` until it is closed. It is there when `basket.allowGiftOptions` is on.
  Why: Amazon keeps a gift message only in the checkout it was saved in, and a link to that checkout opened in another browser went to the basket. Without a window on the server's browser the saved message could not reach an order.
  See [decision record 9](docs/adr/0009-the-account-holder-pays-in-a-window-of-the-servers-browser.md).
- `set-gift-options` sets the gift message and gift wrap for one basket item, saves them and stops. `get-gift-options` reads back what Amazon holds for every item. Both are there only when `basket.allowGiftOptions` is `true`.
  Why: Amazon only offers a gift message and wrap inside checkout, so a basket of presents could not be finished without them.
  See [decision record 6](docs/adr/0006-the-server-may-set-gift-options-and-never-pays.md).
- `mark-as-gift` ticks or unticks "This will be a gift" for one basket item. It is there only when `basket.allowGiftOptions` is `true`.
  Why: a basket of presents had to be marked by hand, one tick at a time.
  The tick is checked by reading the basket before and after, and the reply says where to see it.
- Each basket item carries what the basket page shows beside it: the delivery line with its latest arrival date, the variant lines such as "Scent Name" and whether "This will be a gift" is ticked.
  Why: an assistant checking a basket of presents had to open every product again to see which scent was chosen and when it would arrive.
- `get-product-details` gives the brand, the selected variants and Amazon's note about arriving before Christmas.
  Why: the page shows all three and the reply had none of them.
- `search-products` gives each result's rating, review count and delivery estimate. The brand is given where the page shows one, which amazon.co.uk mostly does not.
  Why: choosing between results meant opening each one.
- The server logs the address it opens pages on when it starts.
  Why: a wrong marketplace in the config should be visible before the first call.
- `get-product-details` gives the delivery estimate and the fastest delivery estimate the product page shows.
  Why: an assistant filling a basket for a date, such as Christmas, could not tell whether an item would arrive in time.
- Every tool says whether it only reads, adds or removes, through MCP tool annotations.
  Why: a client can ask for confirmation before a tool that changes the basket, and could not tell which those were.
- `pnpm smoke`, a live test the account holder runs by hand against their own basket.
  Why: the stand-in for Amazon cannot show that the selectors still match the real site.
- `add-to-cart` takes a `quantity` from 1 to 10 and the reply gives the quantity the basket holds afterwards.
  Why: there was no way to add more than one, and no way to know how many went in.
- `diagnostics.savePages` saves each page a tool reads into a `diagnostics` folder beside the config file. It is off by default.
  Why: the setting existed and did nothing, and a page saved for debugging must never land in the repository folder.
- Pages are opened with a fixed gap between them and a cap per hour, set under `pacing` in the config file.
  Why: the server opened pages as fast as it was asked to.
  See [decision record 5](docs/adr/0005-pages-are-paced-and-basket-changes-are-checked.md).
- A page that fails with a 5xx or a 429 is tried twice more. `Retry-After` is obeyed.
  Why: one slow answer from Amazon failed the whole call.
- A config file, `~/.mcp-server-amazon/config.json`, checked when the server starts. Unknown settings are refused.
  Why: the settings were constants in the source, and a typo in a safety switch should be an error.
  See [decision record 2](docs/adr/0002-settings-come-from-a-config-file.md).
- A `login` command that opens a visible browser window on the server's profile and waits for the account holder to sign in. It types nothing.
  Why: the password, the CAPTCHA and the one-time code belong to the person, in the browser.
- The browser adds `Agent/mcp-server-amazon` to the end of its own user agent, in the login window and in the server.
  Why: software acting for a person should say what it is.
  See [decision record 4](docs/adr/0004-the-browser-runs-as-itself.md).
- The error codes `signed-out`, `robot-check` and `profile-in-use`. A `signed-out` error tells the user to run the login command.
  Why: a client can only react to a failure it can tell apart from the others.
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

- A server gives the browser profile up ten seconds after its last call, where it kept it for five minutes. A server or the login command that finds the profile taken waits in line for it.
  Why: every assistant session starts its own server. The first one to make a call locked the others, and the login command, out for five minutes.
  See [decision record 7](docs/adr/0007-nothing-holds-the-session.md).
- The checkout block works from a list of allowed addresses. The gift tools open three of them while they run. Everything else in checkout is refused, including addresses nobody has seen before.
  Why: a list of what to block lets a new payment address through. A list of what to allow does not.
- A delivery estimate in `get-product-details` is the text and a `latestArrival` date. A delivery line with no date in it is left out.
  Why: "24 - 27 December" has to be compared with a deadline, and "FREE delivery for Prime members" says nothing about when.
- The MCP SDK is upgraded from 1.13.0 to 1.32.3 and the server reports the version in `package.json`.
  Why: the SDK was nineteen releases behind and the server always said it was 1.0.0.
- The tools read pages with the new extractors. The original `cart.ts`, `orders.ts` and `products.ts` are deleted.
  Why: everything under Fixed below was written but not yet in use.
- `add-to-cart`, `remove-from-cart` and `clear-cart` decide what happened by reading the basket before and after.
  Why: the original trusted the words "Added to basket", which Amazon shows even when a limit cut the number down.
- **Breaking.** Tool replies have a new shape. A price is `{ amount, currency }`, a product link is `/dp/<ASIN>` and search results no longer carry images, delivery text or ratings.
  Why: the old replies were whatever text the page held.
- `get-orders-history` leaves out delivery names and addresses unless `orders.includeDeliveryAddress` is `true`.
  Why: the original handed them to the model with every order.
- **Breaking.** The server needs a config file with at least `{ "domain": "amazon.co.uk" }`. Until it exists every tool replies with the path to create.
  Why: the marketplace was guessed from the cookies and fell back to amazon.com.
- **Breaking.** `clear-cart` is only there when `basket.allowClear` is `true`.
  Why: it empties the whole basket, including what the account holder put there.
- One browser is started on first use, shared by every tool call and closed after five idle minutes. Calls run one at a time.
  Why: a new browser was started and closed for every call, and two calls at once could act on the same basket.
- The browser is closed when the client disconnects or the server is stopped.
  Why: a browser left running keeps the profile locked, so the next server or login could not open it.
- `get-orders-history` can be switched off with `orders.enabled`.
  Why: not everyone wants an assistant reading their orders.
- **Breaking.** The project uses pnpm only. Run `pnpm install` where the README said `npm install -D`.
  Why: two lockfiles were committed and they could disagree about what gets installed.
- The build no longer runs `chmod` and the clean script no longer runs `rm`.
  Why: neither exists on Windows, so the project could not be built there.

### Removed

- The demo recording, the screenshots and the `LLM/` folder.
  Why: the demo showed the fake purchase and the notes described code that no longer exists.
- The saved Amazon pages in `mocks/` and mock mode.
  Why: one of them held a real person's name and address, and all of them were amazon.com pages.
- `login_and_save_cookies.cjs` and `amazonCookies.example.json`.
  Why: the script read `AMAZON_PASSWORD` from the environment and typed it into the page. The `login` command replaces both.
- The scripts in `src/*.test.ts`.
  Why: they called live Amazon, checked nothing and did not run on Windows. The live smoke test replaces them.
- `claude_desktop_config.json` and `mcp-server-amazon.log`.
  Why: both were symlinks into one macOS user's home folder and were broken on every other machine.
- `.claude/settings.local.json`.
  Why: it is one person's local tool settings and does not belong in the repository.

### Fixed

- `add-to-cart` waits for the cover panel to open and presses the decline button that is showing. It knows Amazon's two newer decline buttons as well as the old one.
  Why: a product page now holds four decline buttons, hidden until the panel opens. The server pressed the first one before the panel opened, the press did nothing, the question stayed unanswered and Amazon never added the item.
- With `diagnostics.savePages` on, the page an add ends on is saved.
  Why: the product page was only kept by `get-product-details`, so nothing showed what Amazon had answered when an add failed.
- When Amazon asks the headless browser to sign in, the server first looks in a visible window of its own on the same profile, typing nothing, and does the work again if the window shows the account. Only when the window is asked to sign in too does the `signed-out` reply send the account holder to the login command, and the reply says which of the two happened.
  Why: Amazon let a remembered session browse and fill the basket and asked for the sign-in again before the order history. A window on the profile was let through without anybody typing, so the account holder was sent to their desk to renew a session that was good.
  See [decision record 11](docs/adr/0011-the-server-looks-in-a-window-before-it-says-signed-out.md).
- With `diagnostics.savePages` on, a page that asks for a sign-in is saved under the address it ended on.
  Why: the page behind a `signed-out` reply was never kept, so nothing showed what Amazon had asked for.
- Closing the browser waits until its process has gone.
  Why: the checkout window starts a visible browser on the profile straight after the headless one closes, and two browsers cannot share a profile.
- `set-gift-options` waits for Amazon's answer to the save itself before it reads the page back.
  Why: it took the first reply of any kind for the save. Amazon's pages send tracking pings all the time, so the tool moved on and cut the real save off.
- `set-gift-options` stops with `gift-message-refused` when Amazon's page shows a warning under the message.
  Why: the page can refuse a message for reasons of its own, and the tool pressed save regardless.
- A `not-verified` reply from `set-gift-options` says what the page held afterwards and which checkout addresses were refused.
  Why: the first live failure gave nothing to go on.
- The gift tools keep to one checkout and give its link in their replies. `set-gift-options` checks its save in that checkout. A lapsed checkout, or one that no longer matches the basket, is replaced by a new one.
  Why: Amazon keeps a gift message only in the checkout it was saved in. Each call started a new checkout, so a second message lost the first and the account holder's own checkout showed Amazon's default. For a day the tool checked a fresh checkout instead and so could never succeed.
  See [decision record 8](docs/adr/0008-gift-options-live-in-one-checkout.md).
- The gift tools enter checkout by its entry address. They no longer press "Proceed to checkout".
  Why: on amazon.co.uk that button leads to an upsell page first. It was not an allowed address, so the gate refused it and the tools stopped.
- A `checkout-stop` error names the address that was refused.
  Why: the first live run stopped and did not say where.
- Text read from a page leaves out any style or script inside it.
  Why: a delivery line came back with a CSS rule in the middle of it.
- The server closes its browser at once when it reports `signed-out` or `robot-check`.
  Why: it kept the browser profile for five more minutes, so the login command it had just asked for was refused.
- The delivery estimate is found on product pages that use the smaller delivery block.
  Why: the selector named one size of block, and saved pages from 2026-12-20 showed two.
- The basket subtotal and the delete button are looked for first where amazon.co.uk has them.
  Why: the live run on 2026-12-20 found both only on their second selector, which filled the log with fallback notes.
- The basket extractor recognises an empty basket by its structure and by both wordings, "Cart" and "Basket".
  Why: the original check looked for the US wording only, so an empty basket on amazon.co.uk was misread.
- The basket extractor returns every row. A price that cannot be read is marked `unknown`.
  Why: rows with no readable title or price were dropped without a word, so the basket looked smaller than it was.
- An ASIN is a checked type: exactly ten capital letters and digits. Anything else is refused with `invalid-asin`.
  Why: the only check was the length, and an unchecked ASIN went straight into a CSS selector.
- An invalid ASIN or quantity is refused by the tool itself, as an MCP error that starts with `[invalid-asin]` or `[invalid-quantity]`, before any page is opened.
  Why: the refusal was a protocol error with no code, so a client could not tell it from any other bad request.
- A price is an amount and a currency, such as 24.99 and `GBP`.
  Why: prices were passed on as whatever text the page held, so nothing could add them up or compare them.
- Every field has a list of selectors in order of preference, and the extractor reports each fallback it used.
  Why: there was one hard-coded selector per element, so the server broke whenever Amazon moved something.
- A page with no title, basket rows, results list or order list the extractor knows fails with `page-changed`.
  Why: a changed page came back as an empty result, which looks the same as an empty basket or no orders.
- The order extractor leaves the delivery name and address out unless `includeDeliveryAddress` is set.
  Why: the original handed them to the model with every order.
