# 9. The account holder pays in a window of the server's browser

Date: 2026-12-21

## Status

Proposed. Settles the question [record 8](0008-gift-options-live-in-one-checkout.md) left open, and makes one
exception to [record 7](0007-nothing-holds-the-session.md).

## Context

Record 8 has the gift tools keep to one checkout and give its link. On 2026-12-21 that link was opened in the
account holder's own browser, signed in to the same account, minutes after the message was saved. Amazon sent it
to the basket. The same link still opened in the server's browser.

So a checkout can be opened only by the browser that started it. A message the server saves can reach an order
only if the order is placed from the server's browser.

The server must not place it. Records 1 and 6 say the server never pays, and that stays.

## Decision

A tool, `open-checkout-window`, opens a visible window of the server's browser, on the server's profile, at the
gift options page of the checkout the gift tools kept. The account holder reads the messages and pays there.

The server opens that one address and then does nothing in the window. It does not type, click or read. No tool
is given the page.

The window has no checkout gate. The gate of record 6 is for pages the server drives, and it stays on every one
of them. A window the account holder drives has to reach payment.

While the window is open the other tools fail with `checkout-window-open`. They work again when the window is
closed. The server closes the window when it stops.

The tool fails with `no-checkout` when the gift tools have kept no checkout. When Amazon no longer opens the
checkout, it closes the window, forgets the checkout and says to set the gift options again.

The tool is registered only when `basket.allowGiftOptions` is on.

## Consequences

The server can now put a browser in front of a person on a page where an order can be placed. It still cannot
place one. An assistant that calls the tool gets a window on a desk and nothing else.

The window holds the profile until it is closed. This is the exception to record 7. The login command waits for
the profile and says so.

If Amazon asks for the password in the window, the account holder types it there. This removes one run of the
login command, since the 15 minutes of record 8 are counted from that moment.

A basket change while the window is open is refused along with every other tool. That suits record 8: a changed
basket would start a new checkout without the messages.

The purchase number is still forgotten when the server stops, so the window cannot be opened after a restart
until gift options are set again.

On a computer with no display the window cannot open, and the tool fails.
