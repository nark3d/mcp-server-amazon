# 6. The server may set gift options and never pays

Date: 2026-12-20

## Status

Proposed. Supersedes part of [record 1](0001-ordering-is-a-switch-and-no-checkout-is-built.md): the server may now
enter checkout, as far as gift options and no further.

## Context

Record 1 kept the server out of checkout altogether. That was simple to reason about, and it left out something
an assistant filling a basket with presents needs: a gift message and gift wrap. Amazon only offers those inside
checkout, on the gift options page.

The owner decided on 2026-12-20 that the server may walk checkout as far as it must to set gift options, and
must never pay.

A rule like "never click Place your order" is easy to write and easy to break. A selector can match the wrong
button, Amazon can move a step, and a page can redirect by itself. The rule has to hold when the code above it
is wrong.

Three ways of enforcing it were weighed.

Trusting the tools to click only the right things lost because it is a convention, and one bad selector ends it.

Checking the page address before every click is worth having and is not enough alone. It does nothing about a
redirect or a request a page's own script sends.

Stopping the request in the browser is the one that holds whatever the code does. This is the decision.

## Decision

The browser itself refuses checkout addresses. Every page the server opens has a gate installed through the
browser's debugging protocol. A request to anything under `/gp/buy/` or `/checkout/` is paused and the gate
decides: let it through or fail it before it leaves. That covers a click, a form, a script's own request and a
redirect.

The gate works from a list of what is allowed, so an address nobody has seen before is refused.

By default nothing in checkout is allowed. The search, product, basket and order tools run like this. They have
no business in checkout and cannot get there.

The gift tools open the gate to three addresses for as long as they run, and close it again whatever happens:

- the way in from the basket, `/checkout/entry/cart`
- the gift options page of a purchase, `/checkout/p/<purchase>/gift`
- the address that page saves to, `/checkout/p/<purchase>/gift-options`

The payment step, the order review, "Buy now" and every address that places an order are not on the list.

If Amazon opens checkout on another step, the request is refused. The refused address still names the purchase,
and the server uses that to go straight to the gift options page. If there is no purchase to find, the tool stops
with `checkout-stop`.

Amazon moves on to the next step after gift options are saved. That request is refused too. The server then
enters checkout afresh from the basket and reads back what Amazon kept. Reopening the checkout it saved into is
not a check: that checkout held a message which a checkout started from the basket did not.

A gift tool also checks the address of the page it is on before every click and before it types. Anywhere but
the gift options page, it stops with `checkout-stop`.

The gift message is 1 to 240 characters with no web address, which is what Amazon's own page enforces. It is
refused before any request if it breaks that. The tool sets exactly the text it is given.

No tool takes a payment method, an address or a confirmation to buy. There is still no purchase tool, and
`ordering.enabled` still registers nothing.

The behaviour tests rig the stand-in to try it: a button that posts to the place-order address, a page that
redirects to the payment step, a checkout that opens on the payment step and a save that moves on to the order
review. The stand-in must never receive a request outside the three allowed addresses.

## Consequences

The server can go one step into checkout and no further. The account holder still pays, in their own browser.

Entering checkout starts a purchase on Amazon's side, as it does when a person presses "Proceed to checkout" and
then leaves. Nothing is ordered.

If Amazon renames the gift options addresses, the gift tools stop working and say so. They do not fall through
to a page that is not on the list.

The gift options page does not name items by ASIN. The server matches each one to a basket item by its title,
and by its variant line when two share a title. If it cannot tell which item is meant, it stops.

The sender name on the gift options page is the account holder's. The server does not change it and does not
return it.

The gift options selectors and addresses come from one page saved on amazon.co.uk on 2026-12-20. The way in
from the basket has not been run against the real site.

A stopped request is logged, so a tool that keeps hitting the gate shows up in the log.
