# 1. Ordering is a switch and no checkout is built

Date: 2026-12-20

## Status

Proposed

## Context

The original server has a `perform-purchase` tool. It does nothing and always answers "Purchase confirmed!". An
assistant that calls it will tell its user an order has been placed. The user finds out it hasn't when nothing
arrives.

Three options were weighed.

Keep the fake tool and label it as a demo. This lost because the label is in the README and the assistant never
reads the README. It reads the tool's reply.

Build a real checkout now. This lost because the only way to prove a checkout works is to place an order.
Checkout pages also change with the basket: gift options, delivery slots, payment prompts and age checks. Code
that spends money and has never been run against the real thing is worse than no code.

Delete the tool and leave a switch for later. This is the decision.

## Decision

`perform-purchase` is deleted. The config file has `ordering.enabled`, which defaults to `false`.

No purchase tool is registered, whatever the switch says. If the switch is on, the server logs that ordering is
enabled but not built.

Whoever builds a checkout later has to meet this bar:

- the tool asks for an explicit confirmation that names the items and the total
- it reports success only after reading Amazon's own order confirmation page and returns the order number from it
- anything it does not recognise on the way stops it, and it says where it stopped
- it is registered only when `ordering.enabled` is `true`

## Consequences

The assistant can fill the basket and cannot buy. The account holder checks out in their own browser.

Anyone who relied on `perform-purchase` loses it. It never bought anything, so they lose a false answer.

The switch exists before the feature does. That is deliberate: the safe default is in the config schema now, and
a later checkout cannot arrive switched on.
