# 5. Pages are paced and basket changes are checked

Date: 2026-12-20

## Status

Proposed

## Context

The original server opened pages as fast as it was asked to. It slept for fixed times instead of waiting for
the page, retried nothing and decided an item had been added by reading the words "Added to basket".

Amazon publishes no rate for a browser. The one number it does publish is for its product API: one request a
second. Its conditions of use reportedly tell automated agents not to imitate a person, which rules out the usual
trick of a random delay.

A confirmation message is not proof. Amazon shows one when a quantity limit has cut the number down and it can
show one when nothing was added.

## Decision

Every page the server opens goes through a pacer. There is a fixed gap between pages, three seconds by default,
and a cap of 60 pages an hour. Both are in the config file under `pacing`. The gap cannot be set below one second.
When the hour is used up the tool fails with `rate-limited` and says when to try again.

A page that fails with a 5xx or a 429 is tried twice more, after two seconds and then six. A `Retry-After` header
is obeyed. If it asks for more than 30 seconds the tool gives up and says so. A robot check, a sign-in page and a
404 are never retried.

Only page loads are retried. A click that changes the basket happens once.

`add-to-cart` reads the basket, opens the product, clicks once and reads the basket again. The reply is built
from the two readings. If the quantity did not go up the tool fails with `not-verified`, whatever the page said.
`remove-from-cart` and `clear-cart` work the same way.

`add-to-cart` takes a `quantity` from 1 to 10. It means "add this many more". If Amazon allows fewer, the reply
says how many went in.

## Consequences

Adding one item opens three pages, so it takes about ten seconds. Filling a basket with twenty gifts takes a few
minutes and uses the whole hourly allowance. The cap can be raised to 240 in the config.

The server is slower than the original and slower than a person clicking. That is the price of knowing what is
in the basket.

The selectors for the add button, the quantity list and the delete button have not been checked against
amazon.co.uk. The live smoke test is where that happens.
