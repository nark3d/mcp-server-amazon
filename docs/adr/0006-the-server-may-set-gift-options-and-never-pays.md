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

The browser itself refuses checkout addresses. Every page the server opens has a block list installed through
the browser's debugging protocol, and a request that matches it is failed before it leaves. That covers a click,
a form, a script's own request and a redirect.

There are two block lists.

By default the list is every checkout address: anything under `/gp/buy/` or `/checkout/`. The search, product,
basket and order tools run under this list. They have no business in checkout and cannot get there.

A tool that sets gift options runs under a narrower list. It lets the gift options pages through and still
fails the payment page, the order review page, the order confirmation page, "Buy now" and every address that
places an order.

A gift tool also checks the address of the page it is on before it acts. On any page that is not the basket or
gift options it stops with `checkout-stop`.

No tool takes a payment method, an address or a confirmation to buy. There is still no purchase tool, and
`ordering.enabled` still registers nothing.

The behaviour tests rig the stand-in to try it: a button that posts to the place-order address, and a page that
redirects to the payment step. The stand-in must never receive either request.

## Consequences

The server can go one step into checkout and no further. The account holder still pays, in their own browser.

If Amazon renames its checkout addresses, the default list may stop matching them. The narrower list is the
riskier one, because a new payment address would not be on it. The address check before each action is the
second line of defence, and it works from a list of pages that are allowed, so an unknown page is refused.

The gift tools are not built yet. They need a saved copy of the real gift options page to write selectors and
fixtures from.

A stopped request is logged, so a tool that keeps hitting the block shows up in the log.
