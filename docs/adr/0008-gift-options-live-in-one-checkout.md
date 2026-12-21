# 8. Gift options live in one checkout

Date: 2026-12-21

## Status

Proposed. Amends [record 6](0006-the-server-may-set-gift-options-and-never-pays.md): what the gate allows is
unchanged, and which checkout the gift tools use changes.

## Context

Record 6 assumed a gift message saved at checkout belongs to the basket item. Runs against amazon.co.uk on
2026-12-20 and 2026-12-21 showed otherwise.

- Each way in from the basket starts a new checkout with its own purchase number.
- A saved gift message is kept in that checkout and nowhere else. The same checkout still held it after the
  browser was closed and opened again. A checkout started afterwards showed Amazon's default message.
- Only the "This will be a gift" tick is kept with the basket.
- A checkout lapses. One that held a message in the evening sent the browser to the basket the next morning.
- Amazon lets this browser into checkout only when the password was typed in the last 15 minutes. The rest of the
  account stays signed in.

So the first version said "saved" for a message the account holder never saw, and a second message for another
item went into a second checkout and left the first behind. Checking the save in a fresh checkout was tried for a
day. It was honest and it could never pass.

## Decision

The server keeps to one checkout. It remembers the purchase number of the checkout it last entered, for as long as
the server runs.

A gift tool opens that checkout again when it can. It enters checkout afresh from the basket when there is none,
when Amazon no longer opens it, or when its items are not the basket's items.

`set-gift-options` checks its save by reading the same checkout again. Both gift tools give that checkout's link
in their replies and say that the account holder pays from it.

The server still never pays, and the gate of record 6 is unchanged.

## Consequences

The account holder finishes the order from the link, not from the basket's own button. A checkout started from
the basket does not have the messages.

The link stops working when the checkout lapses. The messages are then set again.

A change to the basket after gift options are set starts a new checkout without them. The tool descriptions tell
the assistant to finish the basket first.

The account holder types the password in the login window shortly before the gift tools are used. The server
never types it.

Whether a browser other than the server's can open the server's checkout has not been confirmed. If it cannot,
the account holder needs a window on the server's own profile to pay from, and that is a decision of its own.

The purchase number is forgotten when the server stops. The next gift call then starts a new checkout.
